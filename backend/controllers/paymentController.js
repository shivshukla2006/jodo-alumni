const Razorpay = require('razorpay');
const crypto = require('crypto');
const { pgPool } = require('../config/database');
const { Notification } = require('../models/mongoModels');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create payment order (Micro-scholarship donation)
const createPaymentOrder = async (req, res) => {
  try {
    const { recipientId, amount, purpose } = req.body;
    const donorId = req.user.id;

    // Validate amount
    if (!amount || amount < 1) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Check if recipient exists
    const recipientResult = await pgPool.query(
      'SELECT id, full_name, role FROM users WHERE id = $1 AND is_active = true',
      [recipientId]
    );

    if (recipientResult.rows.length === 0) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    // Create Razorpay order
    const options = {
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        donor_id: donorId,
        recipient_id: recipientId,
        purpose: purpose || 'Micro-scholarship'
      }
    };

    const order = await razorpay.orders.create(options);

    // Save payment record
    const paymentResult = await pgPool.query(
      `INSERT INTO payments (donor_id, recipient_id, amount, currency, razorpay_order_id, status, purpose)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [donorId, recipientId, amount, 'INR', order.id, 'pending', purpose || 'Micro-scholarship']
    );

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      payment: paymentResult.rows[0]
    });

  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(500).json({ error: 'Failed to create payment order', details: error.message });
  }
};

// Verify payment
const verifyPayment = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { orderId, paymentId, signature } = req.body;

    // Verify signature
    const text = orderId + '|' + paymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    if (signature !== expectedSignature) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    await client.query('BEGIN');

    // Update payment record
    const paymentResult = await client.query(
      `UPDATE payments 
       SET razorpay_payment_id = $1, razorpay_signature = $2, status = 'completed'
       WHERE razorpay_order_id = $3
       RETURNING *`,
      [paymentId, signature, orderId]
    );

    if (paymentResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Payment record not found' });
    }

    const payment = paymentResult.rows[0];

    // Award XP to donor
    if (req.user.role === 'alumni') {
      await client.query(
        'UPDATE alumni SET xp_points = xp_points + $1 WHERE user_id = $2',
        [Math.floor(payment.amount / 10), payment.donor_id]
      );
    }

    await client.query('COMMIT');

    // Create notification for recipient
    await Notification.create({
      userId: payment.recipient_id,
      type: 'payment',
      title: 'Scholarship Received!',
      message: `You received a micro-scholarship of ₹${payment.amount}`,
      data: { paymentId: payment.id, amount: payment.amount }
    });

    res.json({
      message: 'Payment verified successfully',
      payment: payment
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Verify payment error:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  } finally {
    client.release();
  }
};

// Get payment history
const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type = 'all' } = req.query; // all, sent, received

    let query = `
      SELECT p.*,
             donor.full_name as donor_name,
             recipient.full_name as recipient_name
      FROM payments p
      LEFT JOIN users donor ON p.donor_id = donor.id
      LEFT JOIN users recipient ON p.recipient_id = recipient.id
      WHERE 
    `;

    let params = [userId];

    if (type === 'sent') {
      query += 'p.donor_id = $1';
    } else if (type === 'received') {
      query += 'p.recipient_id = $1';
    } else {
      query += '(p.donor_id = $1 OR p.recipient_id = $1)';
    }

    query += ' ORDER BY p.created_at DESC';

    const result = await pgPool.query(query, params);

    res.json({ payments: result.rows });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ error: 'Failed to get payment history' });
  }
};

// Get fundraising statistics (Admin)
const getFundraisingStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        COUNT(*) as total_donations,
        SUM(amount) as total_amount,
        AVG(amount) as average_amount,
        COUNT(DISTINCT donor_id) as unique_donors,
        COUNT(DISTINCT recipient_id) as unique_recipients
      FROM payments
      WHERE status = 'completed'
    `;

    const params = [];
    let paramCount = 1;

    if (startDate) {
      query += ` AND created_at >= $${paramCount}`;
      params.push(startDate);
      paramCount++;
    }

    if (endDate) {
      query += ` AND created_at <= $${paramCount}`;
      params.push(endDate);
      paramCount++;
    }

    const result = await pgPool.query(query, params);

    // Top donors
    const topDonorsQuery = `
      SELECT u.id, u.full_name, u.profile_picture,
             COUNT(p.id) as donation_count,
             SUM(p.amount) as total_donated
      FROM users u
      JOIN payments p ON u.id = p.donor_id
      WHERE p.status = 'completed'
      GROUP BY u.id
      ORDER BY total_donated DESC
      LIMIT 10
    `;

    const topDonorsResult = await pgPool.query(topDonorsQuery);

    res.json({
      statistics: result.rows[0],
      topDonors: topDonorsResult.rows
    });

  } catch (error) {
    console.error('Get fundraising stats error:', error);
    res.status(500).json({ error: 'Failed to get fundraising statistics' });
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment,
  getPaymentHistory,
  getFundraisingStats
};



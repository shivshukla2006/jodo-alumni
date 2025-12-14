const express = require('express');
const router = express.Router();
const {
  createPaymentOrder,
  verifyPayment,
  getPaymentHistory,
  getFundraisingStats
} = require('../controllers/paymentController');
const { authenticate, authorize } = require('../middleware/auth');

// Create payment order
router.post('/create-order', authenticate, createPaymentOrder);

// Verify payment
router.post('/verify', authenticate, verifyPayment);

// Get payment history
router.get('/history', authenticate, getPaymentHistory);

// Get fundraising statistics (admin only)
router.get('/fundraising-stats', authenticate, authorize('admin'), getFundraisingStats);

module.exports = router;



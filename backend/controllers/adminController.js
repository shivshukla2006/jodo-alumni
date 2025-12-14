const { pgPool } = require('../config/database');
const { Analytics, ActivityLog } = require('../models/mongoModels');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    // User statistics
    const usersStats = await pgPool.query(`
      SELECT 
        role,
        COUNT(*) as count,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_count
      FROM users
      GROUP BY role
    `);

    // Mentorship statistics
    const mentorshipStats = await pgPool.query(`
      SELECT 
        status,
        COUNT(*) as count,
        AVG(rating) as avg_rating
      FROM mentorships
      GROUP BY status
    `);

    // Payment statistics
    const paymentStats = await pgPool.query(`
      SELECT 
        COUNT(*) as total_donations,
        SUM(amount) as total_amount,
        AVG(amount) as avg_amount
      FROM payments
      WHERE status = 'completed'
    `);

    // Placement statistics
    const placementStats = await pgPool.query(`
      SELECT 
        COUNT(*) as total_placements,
        AVG(package) as avg_package,
        COUNT(CASE WHEN is_ppo = true THEN 1 END) as ppo_count
      FROM placements
    `);

    // Recent activities
    const recentActivities = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(20);

    res.json({
      users: usersStats.rows,
      mentorships: mentorshipStats.rows,
      payments: paymentStats.rows[0],
      placements: placementStats.rows[0],
      recentActivities
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to get dashboard statistics' });
  }
};

// Verify alumni
const verifyAlumni = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { alumniId, status, notes } = req.body;
    const adminId = req.user.id;

    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE alumni 
       SET verification_status = $1, verified_at = CURRENT_TIMESTAMP, verified_by = $2
       WHERE id = $3
       RETURNING *`,
      [status, adminId, alumniId]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Alumni not found' });
    }

    await client.query('COMMIT');

    // Log activity
    await ActivityLog.create({
      userId: adminId,
      userRole: 'admin',
      action: 'ALUMNI_VERIFICATION',
      entityType: 'alumni',
      entityId: alumniId,
      details: { status, notes }
    });

    res.json({
      message: `Alumni ${status} successfully`,
      alumni: result.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Verify alumni error:', error);
    res.status(500).json({ error: 'Failed to verify alumni' });
  } finally {
    client.release();
  }
};

// Get all users with filters
const getAllUsers = async (req, res) => {
  try {
    const { role, isActive, search, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, email, role, full_name, profile_picture, phone, created_at, last_login, is_active FROM users WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (role) {
      query += ` AND role = $${paramCount}`;
      params.push(role);
      paramCount++;
    }

    if (isActive !== undefined) {
      query += ` AND is_active = $${paramCount}`;
      params.push(isActive === 'true');
      paramCount++;
    }

    if (search) {
      query += ` AND (LOWER(full_name) LIKE LOWER($${paramCount}) OR LOWER(email) LIKE LOWER($${paramCount}))`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pgPool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM users WHERE 1=1';
    const countParams = [];
    let countParamIndex = 1;

    if (role) {
      countQuery += ` AND role = $${countParamIndex}`;
      countParams.push(role);
      countParamIndex++;
    }

    if (isActive !== undefined) {
      countQuery += ` AND is_active = $${countParamIndex}`;
      countParams.push(isActive === 'true');
      countParamIndex++;
    }

    if (search) {
      countQuery += ` AND (LOWER(full_name) LIKE LOWER($${countParamIndex}) OR LOWER(email) LIKE LOWER($${countParamIndex}))`;
      countParams.push(`%${search}%`);
    }

    const countResult = await pgPool.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      users: result.rows,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
};

// Deactivate/Activate user
const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;
    const adminId = req.user.id;

    const result = await pgPool.query(
      'UPDATE users SET is_active = $1 WHERE id = $2 RETURNING *',
      [isActive, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Log activity
    await ActivityLog.create({
      userId: adminId,
      userRole: 'admin',
      action: isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      entityType: 'user',
      entityId: userId
    });

    res.json({
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ error: 'Failed to toggle user status' });
  }
};

// Get placement analytics
const getPlacementAnalytics = async (req, res) => {
  try {
    const { year, branch } = req.query;

    // Overall statistics
    let statsQuery = `
      SELECT 
        COUNT(*) as total_placements,
        AVG(package) as avg_package,
        MAX(package) as highest_package,
        MIN(package) as lowest_package,
        COUNT(DISTINCT company) as total_companies,
        COUNT(CASE WHEN is_ppo = true THEN 1 END) as total_ppo
      FROM placements p
      JOIN students s ON p.student_id = s.id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 1;

    if (year) {
      statsQuery += ` AND s.graduation_year = $${paramCount}`;
      params.push(year);
      paramCount++;
    }

    if (branch) {
      statsQuery += ` AND s.branch = $${paramCount}`;
      params.push(branch);
      paramCount++;
    }

    const statsResult = await pgPool.query(statsQuery, params);

    // Top companies
    const companiesQuery = `
      SELECT 
        company,
        COUNT(*) as placement_count,
        AVG(package) as avg_package
      FROM placements
      GROUP BY company
      ORDER BY placement_count DESC, avg_package DESC
      LIMIT 10
    `;

    const companiesResult = await pgPool.query(companiesQuery);

    // Placement by branch
    const branchQuery = `
      SELECT 
        s.branch,
        COUNT(*) as placement_count,
        AVG(p.package) as avg_package
      FROM placements p
      JOIN students s ON p.student_id = s.id
      GROUP BY s.branch
      ORDER BY placement_count DESC
    `;

    const branchResult = await pgPool.query(branchQuery);

    res.json({
      statistics: statsResult.rows[0],
      topCompanies: companiesResult.rows,
      placementByBranch: branchResult.rows
    });

  } catch (error) {
    console.error('Get placement analytics error:', error);
    res.status(500).json({ error: 'Failed to get placement analytics' });
  }
};

// Get mentorship analytics
const getMentorshipAnalytics = async (req, res) => {
  try {
    // Overall statistics
    const statsResult = await pgPool.query(`
      SELECT 
        COUNT(*) as total_mentorships,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_mentorships,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_mentorships,
        AVG(CASE WHEN rating IS NOT NULL THEN rating END) as avg_rating,
        AVG(sessions_completed) as avg_sessions
      FROM mentorships
    `);

    // Top mentors
    const topMentorsResult = await pgPool.query(`
      SELECT 
        u.id, u.full_name, u.profile_picture,
        a.company, a.job_title,
        a.total_mentored, a.xp_points
      FROM alumni a
      JOIN users u ON a.user_id = u.id
      WHERE a.verification_status = 'verified'
      ORDER BY a.total_mentored DESC, a.xp_points DESC
      LIMIT 10
    `);

    // Mentorship trends (monthly)
    const trendsResult = await pgPool.query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as mentorship_count
      FROM mentorships
      WHERE created_at >= NOW() - INTERVAL '12 months'
      GROUP BY month
      ORDER BY month
    `);

    res.json({
      statistics: statsResult.rows[0],
      topMentors: topMentorsResult.rows,
      trends: trendsResult.rows
    });

  } catch (error) {
    console.error('Get mentorship analytics error:', error);
    res.status(500).json({ error: 'Failed to get mentorship analytics' });
  }
};

module.exports = {
  getDashboardStats,
  verifyAlumni,
  getAllUsers,
  toggleUserStatus,
  getPlacementAnalytics,
  getMentorshipAnalytics
};



const { pgPool } = require('../config/database');
const { AchievementLog, Notification } = require('../models/mongoModels');

// Get leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const { role = 'all', limit = 50 } = req.query;

    let query;
    
    if (role === 'student') {
      query = `
        SELECT u.id, u.full_name, u.profile_picture,
               s.xp_points, s.level, s.branch, s.graduation_year
        FROM students s
        JOIN users u ON s.user_id = u.id
        WHERE u.is_active = true
        ORDER BY s.xp_points DESC, s.level DESC
        LIMIT $1
      `;
    } else if (role === 'alumni') {
      query = `
        SELECT u.id, u.full_name, u.profile_picture,
               a.xp_points, a.company, a.job_title, a.total_mentored
        FROM alumni a
        JOIN users u ON a.user_id = u.id
        WHERE u.is_active = true AND a.verification_status = 'verified'
        ORDER BY a.xp_points DESC, a.total_mentored DESC
        LIMIT $1
      `;
    } else {
      // Combined leaderboard
      query = `
        (SELECT u.id, u.full_name, u.profile_picture, u.role,
                s.xp_points, s.level as level_or_mentored
         FROM students s
         JOIN users u ON s.user_id = u.id
         WHERE u.is_active = true)
        UNION ALL
        (SELECT u.id, u.full_name, u.profile_picture, u.role,
                a.xp_points, a.total_mentored as level_or_mentored
         FROM alumni a
         JOIN users u ON a.user_id = u.id
         WHERE u.is_active = true AND a.verification_status = 'verified')
        ORDER BY xp_points DESC
        LIMIT $1
      `;
    }

    const result = await pgPool.query(query, [limit]);

    // Add rank
    const leaderboard = result.rows.map((user, index) => ({
      ...user,
      rank: index + 1
    }));

    res.json({ leaderboard });

  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
};

// Get user badges
const getUserBadges = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pgPool.query(
      `SELECT b.*, ub.earned_at
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = $1
       ORDER BY ub.earned_at DESC`,
      [userId]
    );

    res.json({ badges: result.rows });

  } catch (error) {
    console.error('Get user badges error:', error);
    res.status(500).json({ error: 'Failed to get badges' });
  }
};

// Award badge to user
const awardBadge = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { userId, badgeId } = req.body;

    // Check if badge exists
    const badgeResult = await client.query(
      'SELECT * FROM badges WHERE id = $1',
      [badgeId]
    );

    if (badgeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    const badge = badgeResult.rows[0];

    await client.query('BEGIN');

    // Check if user already has this badge
    const existingBadge = await client.query(
      'SELECT id FROM user_badges WHERE user_id = $1 AND badge_id = $2',
      [userId, badgeId]
    );

    if (existingBadge.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'User already has this badge' });
    }

    // Award badge
    await client.query(
      'INSERT INTO user_badges (user_id, badge_id) VALUES ($1, $2)',
      [userId, badgeId]
    );

    // Get user role
    const userResult = await client.query(
      'SELECT role FROM users WHERE id = $1',
      [userId]
    );

    const userRole = userResult.rows[0].role;

    // Award XP
    if (badge.xp_reward > 0) {
      if (userRole === 'student') {
        await client.query(
          'UPDATE students SET xp_points = xp_points + $1 WHERE user_id = $2',
          [badge.xp_reward, userId]
        );
      } else if (userRole === 'alumni') {
        await client.query(
          'UPDATE alumni SET xp_points = xp_points + $1 WHERE user_id = $2',
          [badge.xp_reward, userId]
        );
      }
    }

    await client.query('COMMIT');

    // Log achievement
    await AchievementLog.create({
      userId,
      achievementType: 'badge',
      title: badge.name,
      description: badge.description,
      xpEarned: badge.xp_reward,
      metadata: { badgeId }
    });

    // Create notification
    await Notification.create({
      userId,
      type: 'badge',
      title: 'New Badge Earned!',
      message: `You earned the "${badge.name}" badge!`,
      data: { badgeId, xpReward: badge.xp_reward }
    });

    res.json({
      message: 'Badge awarded successfully',
      badge
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Award badge error:', error);
    res.status(500).json({ error: 'Failed to award badge' });
  } finally {
    client.release();
  }
};

// Add XP to user
const addXP = async (req, res) => {
  try {
    const { userId, xpAmount, reason } = req.body;

    // Get user role
    const userResult = await pgPool.query(
      'SELECT role FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userRole = userResult.rows[0].role;

    // Add XP based on role
    if (userRole === 'student') {
      await pgPool.query(
        'UPDATE students SET xp_points = xp_points + $1 WHERE user_id = $2',
        [xpAmount, userId]
      );
    } else if (userRole === 'alumni') {
      await pgPool.query(
        'UPDATE alumni SET xp_points = xp_points + $1 WHERE user_id = $2',
        [xpAmount, userId]
      );
    }

    // Log achievement
    await AchievementLog.create({
      userId,
      achievementType: 'xp',
      title: 'XP Earned',
      description: reason || 'Earned XP',
      xpEarned: xpAmount,
      metadata: { reason }
    });

    res.json({
      message: 'XP added successfully',
      xpAdded: xpAmount
    });

  } catch (error) {
    console.error('Add XP error:', error);
    res.status(500).json({ error: 'Failed to add XP' });
  }
};

// Get all available badges
const getAllBadges = async (req, res) => {
  try {
    const result = await pgPool.query(
      'SELECT * FROM badges ORDER BY rarity, name'
    );

    res.json({ badges: result.rows });

  } catch (error) {
    console.error('Get all badges error:', error);
    res.status(500).json({ error: 'Failed to get badges' });
  }
};

// Get user achievement history
const getAchievementHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50 } = req.query;

    const achievements = await AchievementLog.find({ userId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({ achievements });

  } catch (error) {
    console.error('Get achievement history error:', error);
    res.status(500).json({ error: 'Failed to get achievement history' });
  }
};

module.exports = {
  getLeaderboard,
  getUserBadges,
  awardBadge,
  addXP,
  getAllBadges,
  getAchievementHistory
};



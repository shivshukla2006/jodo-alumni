const bcrypt = require('bcryptjs');
const { pgPool } = require('../config/database');
const { generateToken } = require('../utils/jwt');
const { ActivityLog } = require('../models/mongoModels');

// ================= REGISTER =================
const register = async (req, res) => {
  const client = await pgPool.connect();

  try {
    const { email, password, fullName, role, additionalData } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    if (!['student', 'alumni'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be student or alumni' });
    }

    await client.query('BEGIN');

    const userCheck = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (userCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, full_name, profile_picture)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, role, full_name`,
      [email.toLowerCase(), passwordHash, role, fullName, additionalData?.profilePicture || null]
    );

    const user = userResult.rows[0];

    if (role === 'student') {
      await client.query(
        `INSERT INTO students (user_id) VALUES ($1)`,
        [user.id]
      );
    } else {
      await client.query(
        `INSERT INTO alumni (user_id, graduation_year) VALUES ($1, $2)`,
        [user.id, additionalData?.graduationYear]
      );
    }

    await client.query('COMMIT');

    const token = generateToken(user.id, user.role);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  } finally {
    client.release();
  }
};

// ================= LOGIN =================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pgPool.query(
      'SELECT id, email, password_hash, role, full_name FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// ================= GET PROFILE (FIXED) =================
const getProfile = async (req, res) => {
  try {
    
    const userId = req.user.userId;
    const role = req.user.role;

    const userResult = await pgPool.query(
      'SELECT id, email, role, full_name, profile_picture, phone FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    const profile = userResult.rows[0];

    res.json({ profile });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};


const updateProfile = async (req, res) => {
  try {
    // 🔥 REQUIRED FIX
    const userId = req.user.userId;

    await pgPool.query(
      'UPDATE users SET full_name = $1 WHERE id = $2',
      [req.body.fullName, userId]
    );

    res.json({ message: 'Profile updated successfully' });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

module.exports = { register, login, getProfile, updateProfile };

const { pgPool } = require('../config/database');
const { Notification } = require('../models/mongoModels');

// Request mentorship (Student)
const requestMentorship = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { alumniId, message } = req.body;
    const studentUserId = req.user.id;

    // Get student ID
    const studentResult = await client.query(
      'SELECT id FROM students WHERE user_id = $1',
      [studentUserId]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    const studentId = studentResult.rows[0].id;

    // Check if alumni exists and can take more mentees
    const alumniResult = await client.query(
      'SELECT id, max_mentees, current_mentees, user_id FROM alumni WHERE id = $1',
      [alumniId]
    );

    if (alumniResult.rows.length === 0) {
      return res.status(404).json({ error: 'Alumni not found' });
    }

    const alumni = alumniResult.rows[0];

    if (alumni.current_mentees >= alumni.max_mentees) {
      return res.status(400).json({ error: 'Alumni has reached maximum mentee capacity' });
    }

    // Check for existing mentorship
    const existingResult = await client.query(
      'SELECT id, status FROM mentorships WHERE student_id = $1 AND alumni_id = $2 AND status IN ($3, $4)',
      [studentId, alumniId, 'pending', 'active']
    );

    if (existingResult.rows.length > 0) {
      return res.status(400).json({ error: 'Active or pending mentorship request already exists' });
    }

    await client.query('BEGIN');

    // Create mentorship request
    const mentorshipResult = await client.query(
      `INSERT INTO mentorships (student_id, alumni_id, status, request_message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [studentId, alumniId, 'pending', message]
    );

    await client.query('COMMIT');

    // Create notification for alumni
    await Notification.create({
      userId: alumni.user_id,
      type: 'mentorship',
      title: 'New Mentorship Request',
      message: `You have received a new mentorship request`,
      data: { mentorshipId: mentorshipResult.rows[0].id, studentId }
    });

    res.status(201).json({
      message: 'Mentorship request sent successfully',
      mentorship: mentorshipResult.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Request mentorship error:', error);
    res.status(500).json({ error: 'Failed to request mentorship' });
  } finally {
    client.release();
  }
};

// Respond to mentorship request (Alumni)
const respondToMentorship = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { mentorshipId, status, responseMessage } = req.body;
    const alumniUserId = req.user.id;

    if (!['active', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be active or rejected' });
    }

    // Get alumni ID
    const alumniResult = await client.query(
      'SELECT id, user_id FROM alumni WHERE user_id = $1',
      [alumniUserId]
    );

    if (alumniResult.rows.length === 0) {
      return res.status(404).json({ error: 'Alumni profile not found' });
    }

    const alumniId = alumniResult.rows[0].id;

    // Get mentorship
    const mentorshipResult = await client.query(
      `SELECT m.*, s.user_id as student_user_id 
       FROM mentorships m
       JOIN students s ON m.student_id = s.id
       WHERE m.id = $1 AND m.alumni_id = $2 AND m.status = $3`,
      [mentorshipId, alumniId, 'pending']
    );

    if (mentorshipResult.rows.length === 0) {
      return res.status(404).json({ error: 'Pending mentorship request not found' });
    }

    const mentorship = mentorshipResult.rows[0];

    await client.query('BEGIN');

    // Update mentorship status
    const updateResult = await client.query(
      `UPDATE mentorships 
       SET status = $1, response_message = $2, start_date = $3
       WHERE id = $4
       RETURNING *`,
      [status, responseMessage, status === 'active' ? new Date() : null, mentorshipId]
    );

    // Update current mentees count if accepted
    if (status === 'active') {
      await client.query(
        'UPDATE alumni SET current_mentees = current_mentees + 1 WHERE id = $1',
        [alumniId]
      );
    }

    await client.query('COMMIT');

    // Create notification for student
    await Notification.create({
      userId: mentorship.student_user_id,
      type: 'mentorship',
      title: `Mentorship Request ${status === 'active' ? 'Accepted' : 'Rejected'}`,
      message: status === 'active' 
        ? 'Your mentorship request has been accepted!' 
        : 'Your mentorship request was not accepted.',
      data: { mentorshipId, status }
    });

    res.json({
      message: `Mentorship ${status === 'active' ? 'accepted' : 'rejected'} successfully`,
      mentorship: updateResult.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Respond to mentorship error:', error);
    res.status(500).json({ error: 'Failed to respond to mentorship' });
  } finally {
    client.release();
  }
};

// Get user's mentorships
const getMentorships = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const { status } = req.query;

    let query, params;

    if (role === 'student') {
      query = `
        SELECT m.*, 
               u.full_name as alumni_name, u.profile_picture as alumni_picture,
               a.company, a.job_title, a.linkedin_url
        FROM mentorships m
        JOIN students s ON m.student_id = s.id
        JOIN alumni a ON m.alumni_id = a.id
        JOIN users u ON a.user_id = u.id
        WHERE s.user_id = $1
      `;
      params = [userId];
      
      if (status) {
        query += ' AND m.status = $2';
        params.push(status);
      }
      
      query += ' ORDER BY m.created_at DESC';
    } else if (role === 'alumni') {
      query = `
        SELECT m.*,
               u.full_name as student_name, u.profile_picture as student_picture,
               s.branch, s.graduation_year, s.student_id
        FROM mentorships m
        JOIN alumni a ON m.alumni_id = a.id
        JOIN students s ON m.student_id = s.id
        JOIN users u ON s.user_id = u.id
        WHERE a.user_id = $1
      `;
      params = [userId];
      
      if (status) {
        query += ' AND m.status = $2';
        params.push(status);
      }
      
      query += ' ORDER BY m.created_at DESC';
    } else {
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await pgPool.query(query, params);

    res.json({ mentorships: result.rows });

  } catch (error) {
    console.error('Get mentorships error:', error);
    res.status(500).json({ error: 'Failed to get mentorships' });
  }
};

// Complete mentorship
const completeMentorship = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { mentorshipId, rating, feedback } = req.body;
    const userId = req.user.id;

    await client.query('BEGIN');

    // Update mentorship
    const result = await client.query(
      `UPDATE mentorships m
       SET status = 'completed', end_date = CURRENT_TIMESTAMP, rating = $1, feedback = $2
       FROM ${req.user.role === 'student' ? 'students s' : 'alumni a'}
       WHERE m.id = $3 
       AND ${req.user.role === 'student' ? 's' : 'a'}.user_id = $4
       AND m.${req.user.role === 'student' ? 'student_id = s.id' : 'alumni_id = a.id'}
       AND m.status = 'active'
       RETURNING m.*`,
      [rating, feedback, mentorshipId, userId]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Active mentorship not found' });
    }

    // Update alumni stats
    if (req.user.role === 'student') {
      const alumniResult = await client.query(
        'SELECT a.id FROM alumni a WHERE a.id = $1',
        [result.rows[0].alumni_id]
      );
      
      if (alumniResult.rows.length > 0) {
        await client.query(
          `UPDATE alumni 
           SET current_mentees = current_mentees - 1,
               total_mentored = total_mentored + 1,
               xp_points = xp_points + 50
           WHERE id = $1`,
          [result.rows[0].alumni_id]
        );
      }
    }

    await client.query('COMMIT');

    res.json({ 
      message: 'Mentorship completed successfully',
      mentorship: result.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Complete mentorship error:', error);
    res.status(500).json({ error: 'Failed to complete mentorship' });
  } finally {
    client.release();
  }
};

// Get available mentors
const getAvailableMentors = async (req, res) => {
  try {
    const { expertise, company, minExperience, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT a.*, u.full_name, u.profile_picture, u.email,
             (a.max_mentees - a.current_mentees) as available_slots
      FROM alumni a
      JOIN users u ON a.user_id = u.id
      WHERE a.verification_status = 'verified'
        AND a.current_mentees < a.max_mentees
        AND u.is_active = true
    `;

    const params = [];
    let paramCount = 1;

    if (expertise) {
      query += ` AND $${paramCount} = ANY(a.expertise)`;
      params.push(expertise);
      paramCount++;
    }

    if (company) {
      query += ` AND LOWER(a.company) LIKE LOWER($${paramCount})`;
      params.push(`%${company}%`);
      paramCount++;
    }

    if (minExperience) {
      query += ` AND a.experience_years >= $${paramCount}`;
      params.push(minExperience);
      paramCount++;
    }

    query += ` ORDER BY a.xp_points DESC, a.total_mentored DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pgPool.query(query, params);

    // Get total count
    let countQuery = `
      SELECT COUNT(*) 
      FROM alumni a
      JOIN users u ON a.user_id = u.id
      WHERE a.verification_status = 'verified'
        AND a.current_mentees < a.max_mentees
        AND u.is_active = true
    `;

    const countResult = await pgPool.query(countQuery);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      mentors: result.rows,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Get available mentors error:', error);
    res.status(500).json({ error: 'Failed to get mentors' });
  }
};

module.exports = {
  requestMentorship,
  respondToMentorship,
  getMentorships,
  completeMentorship,
  getAvailableMentors
};



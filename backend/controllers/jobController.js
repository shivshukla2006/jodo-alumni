const { pgPool } = require('../config/database');
const { Notification } = require('../models/mongoModels');

// Create job referral (Alumni)
const createJobReferral = async (req, res) => {
  try {
    const {
      company,
      position,
      jobDescription,
      requirements,
      location,
      salaryRange,
      deadline,
      maxReferrals
    } = req.body;

    const alumniUserId = req.user.id;

    // Get alumni ID
    const alumniResult = await pgPool.query(
      'SELECT id FROM alumni WHERE user_id = $1',
      [alumniUserId]
    );

    if (alumniResult.rows.length === 0) {
      return res.status(404).json({ error: 'Alumni profile not found' });
    }

    const alumniId = alumniResult.rows[0].id;

    // Create job referral
    const result = await pgPool.query(
      `INSERT INTO job_referrals 
       (alumni_id, company, position, job_description, requirements, location, salary_range, deadline, max_referrals)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        alumniId,
        company,
        position,
        jobDescription,
        requirements,
        location,
        salaryRange,
        deadline,
        maxReferrals || 5
      ]
    );

    res.status(201).json({
      message: 'Job referral created successfully',
      jobReferral: result.rows[0]
    });

  } catch (error) {
    console.error('Create job referral error:', error);
    res.status(500).json({ error: 'Failed to create job referral' });
  }
};

// Get job referrals
const getJobReferrals = async (req, res) => {
  try {
    const { status, company, position, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT jr.*,
             u.full_name as alumni_name,
             a.company as alumni_company,
             a.job_title as alumni_position
      FROM job_referrals jr
      JOIN alumni a ON jr.alumni_id = a.id
      JOIN users u ON a.user_id = u.id
      WHERE jr.is_active = true
        AND (jr.deadline IS NULL OR jr.deadline >= CURRENT_DATE)
        AND jr.current_applications < jr.max_referrals
    `;

    const params = [];
    let paramCount = 1;

    if (company) {
      query += ` AND LOWER(jr.company) LIKE LOWER($${paramCount})`;
      params.push(`%${company}%`);
      paramCount++;
    }

    if (position) {
      query += ` AND LOWER(jr.position) LIKE LOWER($${paramCount})`;
      params.push(`%${position}%`);
      paramCount++;
    }

    query += ` ORDER BY jr.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pgPool.query(query, params);

    res.json({ jobReferrals: result.rows });

  } catch (error) {
    console.error('Get job referrals error:', error);
    res.status(500).json({ error: 'Failed to get job referrals' });
  }
};

// Apply for job referral (Student)
const applyForJob = async (req, res) => {
  const client = await pgPool.connect();
  
  try {
    const { referralId, coverLetter, resumeUrl } = req.body;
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

    // Check if job referral exists and is active
    const jobResult = await client.query(
      `SELECT jr.*, a.user_id as alumni_user_id
       FROM job_referrals jr
       JOIN alumni a ON jr.alumni_id = a.id
       WHERE jr.id = $1 AND jr.is_active = true
         AND jr.current_applications < jr.max_referrals
         AND (jr.deadline IS NULL OR jr.deadline >= CURRENT_DATE)`,
      [referralId]
    );

    if (jobResult.rows.length === 0) {
      return res.status(404).json({ error: 'Job referral not available' });
    }

    const job = jobResult.rows[0];

    // Check if already applied
    const existingApplication = await client.query(
      'SELECT id FROM job_applications WHERE referral_id = $1 AND student_id = $2',
      [referralId, studentId]
    );

    if (existingApplication.rows.length > 0) {
      return res.status(400).json({ error: 'Already applied for this job' });
    }

    await client.query('BEGIN');

    // Create application
    const applicationResult = await client.query(
      `INSERT INTO job_applications (referral_id, student_id, cover_letter, resume_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [referralId, studentId, coverLetter, resumeUrl]
    );

    // Update application count
    await client.query(
      'UPDATE job_referrals SET current_applications = current_applications + 1 WHERE id = $1',
      [referralId]
    );

    await client.query('COMMIT');

    // Create notification for alumni
    await Notification.create({
      userId: job.alumni_user_id,
      type: 'system',
      title: 'New Job Application',
      message: `A student applied for your ${job.position} referral at ${job.company}`,
      data: { applicationId: applicationResult.rows[0].id, referralId }
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application: applicationResult.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Apply for job error:', error);
    res.status(500).json({ error: 'Failed to apply for job' });
  } finally {
    client.release();
  }
};

// Get user's job applications
const getMyApplications = async (req, res) => {
  try {
    const studentUserId = req.user.id;

    const result = await pgPool.query(
      `SELECT ja.*, jr.company, jr.position, jr.location, jr.salary_range,
              u.full_name as alumni_name
       FROM job_applications ja
       JOIN job_referrals jr ON ja.referral_id = jr.id
       JOIN students s ON ja.student_id = s.id
       JOIN alumni a ON jr.alumni_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE s.user_id = $1
       ORDER BY ja.applied_at DESC`,
      [studentUserId]
    );

    res.json({ applications: result.rows });

  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ error: 'Failed to get applications' });
  }
};

// Update application status (Alumni)
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId, status, notes } = req.body;
    const alumniUserId = req.user.id;

    // Verify alumni owns this job referral
    const result = await pgPool.query(
      `UPDATE job_applications ja
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       FROM job_referrals jr
       JOIN alumni a ON jr.alumni_id = a.id
       WHERE ja.id = $2
         AND ja.referral_id = jr.id
         AND a.user_id = $3
       RETURNING ja.*, jr.company, jr.position, ja.student_id`,
      [status, applicationId, alumniUserId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found or unauthorized' });
    }

    const application = result.rows[0];

    // Get student user ID for notification
    const studentResult = await pgPool.query(
      'SELECT user_id FROM students WHERE id = $1',
      [application.student_id]
    );

    if (studentResult.rows.length > 0) {
      // Create notification for student
      await Notification.create({
        userId: studentResult.rows[0].user_id,
        type: 'system',
        title: 'Application Status Updated',
        message: `Your application for ${application.position} at ${application.company} is now: ${status}`,
        data: { applicationId, status }
      });
    }

    res.json({
      message: 'Application status updated',
      application: result.rows[0]
    });

  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ error: 'Failed to update application status' });
  }
};

module.exports = {
  createJobReferral,
  getJobReferrals,
  applyForJob,
  getMyApplications,
  updateApplicationStatus
};



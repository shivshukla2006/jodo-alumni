const { pgPool, connectMongoDB } = require('../config/database');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const seedData = async () => {
  const client = await pgPool.connect();
  
  try {
    console.log('🌱 Starting database seeding...');

    await connectMongoDB();
    await client.query('BEGIN');

    // Clear existing data (in reverse order of dependencies)
    console.log('🗑️  Clearing existing data...');
    await client.query('TRUNCATE user_badges, badges, job_applications, job_referrals, placements, event_registrations, events, payments, interview_questions, mentorships, alumni, students, users RESTART IDENTITY CASCADE');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Seed users
    console.log('👥 Seeding users...');
    
    // Admin
    await client.query(`
      INSERT INTO users (email, password_hash, role, full_name, phone) 
      VALUES ('admin@jodoalumni.com', $1, 'admin', 'Admin User', '9876543210')
    `, [hashedPassword]);

    // Students
    const studentEmails = [
      'student1@college.edu',
      'student2@college.edu',
      'student3@college.edu',
      'student4@college.edu',
      'student5@college.edu'
    ];

    for (let i = 0; i < studentEmails.length; i++) {
      await client.query(`
        INSERT INTO users (email, password_hash, role, full_name, phone) 
        VALUES ($1, $2, 'student', $3, $4)
      `, [studentEmails[i], hashedPassword, `Student ${i + 1}`, `98765432${10 + i}`]);
    }

    // Alumni
    const alumniData = [
      { email: 'alumni1@company.com', name: 'Rahul Sharma', company: 'Google', title: 'Senior Software Engineer', linkedin: 'https://linkedin.com/in/rahulsharma' },
      { email: 'alumni2@company.com', name: 'Priya Patel', company: 'Microsoft', title: 'Product Manager', linkedin: 'https://linkedin.com/in/priyapatel' },
      { email: 'alumni3@company.com', name: 'Amit Kumar', company: 'Amazon', title: 'Data Scientist', linkedin: 'https://linkedin.com/in/amitkumar' },
      { email: 'alumni4@company.com', name: 'Sneha Reddy', company: 'Flipkart', title: 'Tech Lead', linkedin: 'https://linkedin.com/in/snehareddy' },
      { email: 'alumni5@company.com', name: 'Vikram Singh', company: 'Infosys', title: 'Solution Architect', linkedin: 'https://linkedin.com/in/vikramsingh' }
    ];

    for (const alumni of alumniData) {
      await client.query(`
        INSERT INTO users (email, password_hash, role, full_name, phone) 
        VALUES ($1, $2, 'alumni', $3, $4)
      `, [alumni.email, hashedPassword, alumni.name, '98765432' + Math.floor(Math.random() * 100)]);
    }

    // Get user IDs
    const adminResult = await client.query('SELECT id FROM users WHERE role = $1 LIMIT 1', ['admin']);
    const adminId = adminResult.rows[0].id;

    const studentsResult = await client.query('SELECT id, email FROM users WHERE role = $1', ['student']);
    const alumniResult = await client.query('SELECT id, email FROM users WHERE role = $1', ['alumni']);

    // Seed student profiles
    console.log('🎓 Seeding student profiles...');
    const branches = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil'];
    const skills = [
      ['Python', 'JavaScript', 'React'],
      ['Java', 'Spring Boot', 'MySQL'],
      ['C++', 'Data Structures', 'Algorithms'],
      ['Node.js', 'MongoDB', 'Express'],
      ['Machine Learning', 'TensorFlow', 'Python']
    ];

    for (let i = 0; i < studentsResult.rows.length; i++) {
      await client.query(`
        INSERT INTO students (user_id, student_id, graduation_year, current_year, branch, cgpa, skills, bio, xp_points, level)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `, [
        studentsResult.rows[i].id,
        `STU${2020 + i}`,
        2024 + (i % 2),
        3 + (i % 2),
        branches[i % branches.length],
        (7.5 + Math.random() * 2).toFixed(2),
        skills[i % skills.length],
        `Passionate about technology and eager to learn from industry experts.`,
        Math.floor(Math.random() * 500),
        Math.floor(Math.random() * 5) + 1
      ]);
    }

    // Seed alumni profiles
    console.log('🎯 Seeding alumni profiles...');
    const expertiseOptions = [
      ['Software Development', 'System Design', 'Leadership'],
      ['Product Management', 'Agile', 'Strategy'],
      ['Data Science', 'Machine Learning', 'Analytics'],
      ['Web Development', 'Cloud Computing', 'DevOps'],
      ['Enterprise Architecture', 'Technical Leadership', 'Mentoring']
    ];

    for (let i = 0; i < alumniResult.rows.length; i++) {
      await client.query(`
        INSERT INTO alumni (user_id, linkedin_url, verification_status, company, job_title, graduation_year, branch, experience_years, expertise, bio, xp_points, verified_at, verified_by)
        VALUES ($1, $2, 'verified', $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP, $11)
      `, [
        alumniResult.rows[i].id,
        alumniData[i].linkedin,
        alumniData[i].company,
        alumniData[i].title,
        2015 + i,
        branches[i % branches.length],
        5 + i,
        expertiseOptions[i % expertiseOptions.length],
        `Experienced professional passionate about mentoring the next generation.`,
        Math.floor(Math.random() * 1000) + 500,
        adminId
      ]);
    }

    // Seed badges
    console.log('🏆 Seeding badges...');
    const badges = [
      { name: 'First Mentorship', description: 'Complete your first mentorship session', xp: 50, rarity: 'common' },
      { name: 'Helpful Alumni', description: 'Mentor 5 students successfully', xp: 200, rarity: 'rare' },
      { name: 'Rising Star', description: 'Reach level 10', xp: 100, rarity: 'rare' },
      { name: 'Knowledge Sharer', description: 'Upload 10 interview questions', xp: 150, rarity: 'epic' },
      { name: 'Top Contributor', description: 'Earn 1000 XP points', xp: 500, rarity: 'legendary' }
    ];

    for (const badge of badges) {
      await client.query(`
        INSERT INTO badges (name, description, xp_reward, rarity)
        VALUES ($1, $2, $3, $4)
      `, [badge.name, badge.description, badge.xp, badge.rarity]);
    }

    // Seed mentorships
    console.log('🤝 Seeding mentorships...');
    const studentIds = await client.query('SELECT id FROM students');
    const alumniIds = await client.query('SELECT id FROM alumni');

    // Create some active and completed mentorships
    for (let i = 0; i < 3; i++) {
      await client.query(`
        INSERT INTO mentorships (student_id, alumni_id, status, request_message, response_message, start_date, sessions_completed, rating)
        VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP - INTERVAL '30 days', $6, $7)
      `, [
        studentIds.rows[i].id,
        alumniIds.rows[i].id,
        i % 2 === 0 ? 'active' : 'completed',
        'I would love to learn from your experience!',
        'Happy to help! Let\'s connect.',
        i + 1,
        i % 2 === 0 ? null : Math.floor(Math.random() * 5) + 1
      ]);
    }

    // Update alumni mentee counts
    await client.query(`
      UPDATE alumni SET current_mentees = 1, total_mentored = 1 WHERE id IN (SELECT id FROM alumni LIMIT 2)
    `);

    // Seed interview questions
    console.log('💡 Seeding interview questions...');
    const questions = [
      { company: 'Google', position: 'Software Engineer', type: 'Technical', difficulty: 'Hard', question: 'Design a URL shortening service like bit.ly', answer: 'Use hash function, database design with auto-increment ID...' },
      { company: 'Microsoft', position: 'Product Manager', type: 'Behavioral', difficulty: 'Medium', question: 'Tell me about a time you handled conflict in a team', answer: 'Use STAR method...' },
      { company: 'Amazon', position: 'Data Scientist', type: 'Technical', difficulty: 'Medium', question: 'Explain the difference between supervised and unsupervised learning', answer: 'Supervised learning uses labeled data...' }
    ];

    for (let i = 0; i < questions.length; i++) {
      await client.query(`
        INSERT INTO interview_questions (alumni_id, company, position, question_type, difficulty, question, answer, tags)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        alumniIds.rows[i % alumniIds.rows.length].id,
        questions[i].company,
        questions[i].position,
        questions[i].type,
        questions[i].difficulty,
        questions[i].question,
        questions[i].answer,
        [questions[i].type, questions[i].company]
      ]);
    }

    // Seed job referrals
    console.log('💼 Seeding job referrals...');
    await client.query(`
      INSERT INTO job_referrals (alumni_id, company, position, job_description, requirements, location, salary_range, deadline, max_referrals)
      VALUES 
      ($1, 'Google', 'Software Engineer Intern', 'Work on cutting-edge projects', 'Strong DSA skills, Python/Java', 'Bangalore', '50k-80k/month', CURRENT_DATE + INTERVAL '30 days', 5),
      ($2, 'Microsoft', 'Product Intern', 'Join product team', 'Good communication, analytical skills', 'Hyderabad', '40k-60k/month', CURRENT_DATE + INTERVAL '45 days', 3)
    `, [alumniIds.rows[0].id, alumniIds.rows[1].id]);

    // Seed placements
    console.log('🎉 Seeding placements...');
    await client.query(`
      INSERT INTO placements (student_id, company, position, package, offer_date, referred_by)
      VALUES ($1, 'TCS', 'Software Developer', 3.5, CURRENT_DATE - INTERVAL '60 days', $2)
    `, [studentIds.rows[4].id, alumniIds.rows[4].id]);

    await client.query('COMMIT');
    console.log('✅ Database seeding completed successfully!');
    
    console.log('\n📋 Sample Credentials:');
    console.log('Admin: admin@jodoalumni.com / password123');
    console.log('Student: student1@college.edu / password123');
    console.log('Alumni: alumni1@company.com / password123');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding error:', error);
    throw error;
  } finally {
    client.release();
    pgPool.end();
    process.exit(0);
  }
};

// Run seeding
seedData();



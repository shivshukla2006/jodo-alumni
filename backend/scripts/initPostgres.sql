-- JodoAlumni PostgreSQL Schema
-- Run this script to initialize the database structure

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('student', 'alumni', 'admin');
CREATE TYPE mentorship_status AS ENUM ('pending', 'active', 'completed', 'rejected');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE referral_status AS ENUM ('pending', 'applied', 'interview', 'hired', 'rejected');

-- Users Table (Core user data)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    full_name VARCHAR(255) NOT NULL,
    profile_picture VARCHAR(500),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    student_id VARCHAR(50) UNIQUE,
    graduation_year INTEGER,
    current_year INTEGER,
    branch VARCHAR(100),
    cgpa DECIMAL(3, 2),
    skills TEXT[],
    interests TEXT[],
    resume_url VARCHAR(500),
    bio TEXT,
    xp_points INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alumni Table
CREATE TABLE IF NOT EXISTS alumni (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    linkedin_url VARCHAR(500),
    verification_status verification_status DEFAULT 'pending',
    company VARCHAR(255),
    job_title VARCHAR(255),
    graduation_year INTEGER NOT NULL,
    branch VARCHAR(100),
    experience_years INTEGER,
    expertise TEXT[],
    max_mentees INTEGER DEFAULT 5,
    current_mentees INTEGER DEFAULT 0,
    total_mentored INTEGER DEFAULT 0,
    bio TEXT,
    achievements TEXT[],
    xp_points INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP,
    verified_by INTEGER REFERENCES users(id)
);

-- Mentorship Requests
CREATE TABLE IF NOT EXISTS mentorships (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    alumni_id INTEGER REFERENCES alumni(id) ON DELETE CASCADE,
    status mentorship_status DEFAULT 'pending',
    request_message TEXT,
    response_message TEXT,
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    sessions_completed INTEGER DEFAULT 0,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Interview Questions Bank
CREATE TABLE IF NOT EXISTS interview_questions (
    id SERIAL PRIMARY KEY,
    alumni_id INTEGER REFERENCES alumni(id) ON DELETE SET NULL,
    company VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    question_type VARCHAR(100), -- Technical, HR, Behavioral
    difficulty VARCHAR(50), -- Easy, Medium, Hard
    question TEXT NOT NULL,
    answer TEXT,
    tags TEXT[],
    upvotes INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Job Referrals
CREATE TABLE IF NOT EXISTS job_referrals (
    id SERIAL PRIMARY KEY,
    alumni_id INTEGER REFERENCES alumni(id) ON DELETE CASCADE,
    company VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    job_description TEXT,
    requirements TEXT,
    location VARCHAR(255),
    salary_range VARCHAR(100),
    deadline DATE,
    status referral_status DEFAULT 'pending',
    max_referrals INTEGER DEFAULT 5,
    current_applications INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Job Applications
CREATE TABLE IF NOT EXISTS job_applications (
    id SERIAL PRIMARY KEY,
    referral_id INTEGER REFERENCES job_referrals(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    status referral_status DEFAULT 'pending',
    cover_letter TEXT,
    resume_url VARCHAR(500),
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(referral_id, student_id)
);

-- Badges
CREATE TABLE IF NOT EXISTS badges (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_url VARCHAR(500),
    criteria JSONB, -- Conditions to earn badge
    xp_reward INTEGER DEFAULT 0,
    rarity VARCHAR(50) DEFAULT 'common' -- common, rare, epic, legendary
);

-- User Badges (Many-to-Many)
CREATE TABLE IF NOT EXISTS user_badges (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    badge_id INTEGER REFERENCES badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, badge_id)
);

-- Payments/Donations (Micro-scholarships)
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    donor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    recipient_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    razorpay_order_id VARCHAR(255),
    razorpay_payment_id VARCHAR(255),
    razorpay_signature VARCHAR(500),
    status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
    purpose TEXT, -- Scholarship, donation, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Placements Tracking
CREATE TABLE IF NOT EXISTS placements (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    company VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    package DECIMAL(10, 2), -- in lakhs
    offer_date DATE,
    joining_date DATE,
    is_ppo BOOLEAN DEFAULT false,
    referred_by INTEGER REFERENCES alumni(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events (will also be in MongoDB for detailed logs)
CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_type VARCHAR(100), -- Workshop, Webinar, Networking, etc.
    organizer_id INTEGER REFERENCES users(id),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    location VARCHAR(255),
    is_virtual BOOLEAN DEFAULT false,
    max_participants INTEGER,
    registered_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Event Registrations
CREATE TABLE IF NOT EXISTS event_registrations (
    id SERIAL PRIMARY KEY,
    event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    attended BOOLEAN DEFAULT false,
    UNIQUE(event_id, user_id)
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_alumni_user_id ON alumni(user_id);
CREATE INDEX idx_mentorships_student ON mentorships(student_id);
CREATE INDEX idx_mentorships_alumni ON mentorships(alumni_id);
CREATE INDEX idx_mentorships_status ON mentorships(status);
CREATE INDEX idx_job_applications_student ON job_applications(student_id);
CREATE INDEX idx_placements_student ON placements(student_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mentorships_updated_at BEFORE UPDATE ON mentorships
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_job_applications_updated_at BEFORE UPDATE ON job_applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



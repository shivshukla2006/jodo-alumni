import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { 
  FaUserGraduate, 
  FaHandshake, 
  FaTrophy, 
  FaComments, 
  FaBriefcase,
  FaDonate,
  FaChartLine,
  FaShieldAlt
} from 'react-icons/fa';
import './LandingPage.css';

const LandingPage = () => {
  return (
    <div className="landing-page">
      <Navbar />
      
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-text fade-in">
            <h1>Connect. Learn. Grow.</h1>
            <p className="hero-subtitle">
              Bridge the gap between students and alumni. Build meaningful mentorship relationships,
              access career opportunities, and contribute to your alma mater's success.
            </p>
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started
              </Link>
              <Link to="/about" className="btn btn-outline btn-lg">
                Learn More
              </Link>
            </div>
          </div>
          <div className="hero-image fade-in">
            <div className="hero-illustration">
              <FaUserGraduate className="floating-icon" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose JodoAlumni?</h2>
          <p className="section-subtitle">
            A comprehensive platform designed to foster alumni-student relationships
          </p>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FaHandshake />
              </div>
              <h3>Mentorship Programs</h3>
              <p>Connect with experienced alumni mentors for guidance in your career journey</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FaComments />
              </div>
              <h3>Real-time Communication</h3>
              <p>Chat and video call with mentors. Get instant feedback and support</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FaBriefcase />
              </div>
              <h3>Job Referrals</h3>
              <p>Access exclusive job opportunities through alumni referral pipeline</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FaTrophy />
              </div>
              <h3>Gamification</h3>
              <p>Earn badges, XP points, and climb the leaderboard for active participation</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FaDonate />
              </div>
              <h3>Micro-scholarships</h3>
              <p>Alumni can donate to support deserving students' education</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FaChartLine />
              </div>
              <h3>Analytics Dashboard</h3>
              <p>Track mentorships, placements, and fundraising with detailed insights</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FaUserGraduate />
              </div>
              <h3>Interview Bank</h3>
              <p>Access real interview questions and resources shared by alumni</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FaShieldAlt />
              </div>
              <h3>Secure & Private</h3>
              <p>Role-based access control and encrypted data for your security</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works-section">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Create Your Profile</h3>
              <p>Sign up as a student or alumni and complete your profile with relevant information</p>
            </div>

            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Connect & Request</h3>
              <p>Browse available mentors and send mentorship requests with your goals</p>
            </div>

            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Engage & Learn</h3>
              <p>Have meaningful conversations, attend sessions, and access resources</p>
            </div>

            <div className="step-card">
              <div className="step-number">4</div>
              <h3>Grow Together</h3>
              <p>Track progress, earn rewards, and contribute back to the community</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <h3>500+</h3>
              <p>Active Alumni Mentors</p>
            </div>
            <div className="stat-card">
              <h3>2000+</h3>
              <p>Students Connected</p>
            </div>
            <div className="stat-card">
              <h3>5000+</h3>
              <p>Mentorship Sessions</p>
            </div>
            <div className="stat-card">
              <h3>₹10L+</h3>
              <p>Scholarships Funded</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container cta-content">
          <h2>Ready to Get Started?</h2>
          <p>Join thousands of students and alumni building meaningful connections</p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Join JodoAlumni Today
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>JodoAlumni</h4>
              <p>Empowering students through alumni mentorship and support</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/faq">FAQ</Link>
            </div>
            <div className="footer-section">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 JodoAlumni. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;



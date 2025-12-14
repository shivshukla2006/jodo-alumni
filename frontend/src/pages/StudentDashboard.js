import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { mentorshipAPI, jobAPI, gamificationAPI } from '../utils/api';
import { FaUser, FaTrophy, FaHandshake, FaBriefcase, FaStar, FaUsers } from 'react-icons/fa';
import './Dashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [mentorships, setMentorships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [mentorshipsRes, applicationsRes, badgesRes] = await Promise.all([
        mentorshipAPI.getMentorships({ status: 'active' }),
        jobAPI.getMyApplications(),
        gamificationAPI.getUserBadges()
      ]);

      setMentorships(mentorshipsRes.data.mentorships);
      setApplications(applicationsRes.data.applications);
      setBadges(badgesRes.data.badges);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="dashboard-loading">
          <div className="spinner"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1>Welcome back, {user.full_name}! 🎓</h1>
            <p>Here's what's happening with your mentorships and applications</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
              <FaHandshake />
            </div>
            <div className="stat-info">
              <h3>{mentorships.length}</h3>
              <p>Active Mentorships</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
              <FaBriefcase />
            </div>
            <div className="stat-info">
              <h3>{applications.length}</h3>
              <p>Job Applications</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #4facfe, #00f2fe)' }}>
              <FaTrophy />
            </div>
            <div className="stat-info">
              <h3>{user.studentData?.xp_points || 0}</h3>
              <p>XP Points</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fa709a, #fee140)' }}>
              <FaStar />
            </div>
            <div className="stat-info">
              <h3>{badges.length}</h3>
              <p>Badges Earned</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-cards">
            <Link to="/mentorship" className="action-card">
              <FaUsers />
              <h3>Find Mentors</h3>
              <p>Connect with alumni mentors</p>
            </Link>
            <Link to="/jobs" className="action-card">
              <FaBriefcase />
              <h3>Browse Jobs</h3>
              <p>Explore job referrals</p>
            </Link>
            <Link to="/leaderboard" className="action-card">
              <FaTrophy />
              <h3>Leaderboard</h3>
              <p>See your ranking</p>
            </Link>
            <Link to="/profile" className="action-card">
              <FaUser />
              <h3>Edit Profile</h3>
              <p>Update your information</p>
            </Link>
          </div>
        </div>

        {/* Active Mentorships */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Active Mentorships</h2>
            <Link to="/mentorship" className="btn btn-primary">Find More Mentors</Link>
          </div>
          
          {mentorships.length === 0 ? (
            <div className="empty-state">
              <FaHandshake className="empty-icon" />
              <p>You don't have any active mentorships yet</p>
              <Link to="/mentorship" className="btn btn-primary">Browse Mentors</Link>
            </div>
          ) : (
            <div className="cards-grid">
              {mentorships.map((mentorship) => (
                <div key={mentorship.id} className="card">
                  <div className="mentor-header">
                    <div className="mentor-avatar">
                      {mentorship.alumni_picture ? (
                        <img src={mentorship.alumni_picture} alt={mentorship.alumni_name} />
                      ) : (
                        <FaUser />
                      )}
                    </div>
                    <div>
                      <h3>{mentorship.alumni_name}</h3>
                      <p>{mentorship.job_title} at {mentorship.company}</p>
                    </div>
                  </div>
                  <div className="mentorship-info">
                    <span className="badge badge-success">Active</span>
                    <p>Sessions: {mentorship.sessions_completed || 0}</p>
                  </div>
                  <Link to="/chat" className="btn btn-outline btn-sm">Send Message</Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Applications */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Job Applications</h2>
            <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
          </div>
          
          {applications.length === 0 ? (
            <div className="empty-state">
              <FaBriefcase className="empty-icon" />
              <p>You haven't applied to any jobs yet</p>
              <Link to="/jobs" className="btn btn-primary">Browse Job Referrals</Link>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Position</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Applied On</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td>{app.company}</td>
                      <td>{app.position}</td>
                      <td>{app.location}</td>
                      <td>
                        <span className={`badge badge-${getStatusColor(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Badges</h2>
              <Link to="/leaderboard" className="btn btn-outline">View All</Link>
            </div>
            <div className="badges-grid">
              {badges.slice(0, 4).map((badge) => (
                <div key={badge.id} className="badge-card">
                  <div className="badge-icon">🏆</div>
                  <h4>{badge.name}</h4>
                  <p>{badge.description}</p>
                  <small>{new Date(badge.earned_at).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

const getStatusColor = (status) => {
  const colors = {
    pending: 'warning',
    applied: 'primary',
    interview: 'primary',
    hired: 'success',
    rejected: 'danger'
  };
  return colors[status] || 'primary';
};

export default StudentDashboard;



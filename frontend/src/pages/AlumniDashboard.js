import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { mentorshipAPI, gamificationAPI } from '../utils/api';
import { FaUsers, FaTrophy, FaHandshake, FaCheck, FaClock, FaStar } from 'react-icons/fa';
import './Dashboard.css';

const AlumniDashboard = () => {
  const { user } = useAuth();
  const [mentorships, setMentorships] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [allMentorships, badgesRes] = await Promise.all([
        mentorshipAPI.getMentorships(),
        gamificationAPI.getUserBadges()
      ]);

      const active = allMentorships.data.mentorships.filter(m => m.status === 'active');
      const pending = allMentorships.data.mentorships.filter(m => m.status === 'pending');
      
      setMentorships(active);
      setPendingRequests(pending);
      setBadges(badgesRes.data.badges);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMentorshipResponse = async (mentorshipId, status) => {
    try {
      await mentorshipAPI.respondToMentorship({
        mentorshipId,
        status,
        responseMessage: status === 'active' ? 'Looking forward to mentoring you!' : 'Unable to accept at this time.'
      });
      fetchDashboardData();
    } catch (error) {
      console.error('Error responding to mentorship:', error);
      alert('Failed to respond to request');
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

  const alumniData = user.alumniData || {};
  const availableSlots = (alumniData.max_mentees || 5) - (alumniData.current_mentees || 0);

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1>Welcome back, {user.full_name}! 👋</h1>
            <p>{alumniData.job_title} at {alumniData.company}</p>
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
              <p>Active Mentees</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
              <FaClock />
            </div>
            <div className="stat-info">
              <h3>{pendingRequests.length}</h3>
              <p>Pending Requests</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #4facfe, #00f2fe)' }}>
              <FaTrophy />
            </div>
            <div className="stat-info">
              <h3>{alumniData.xp_points || 0}</h3>
              <p>XP Points</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fa709a, #fee140)' }}>
              <FaUsers />
            </div>
            <div className="stat-info">
              <h3>{availableSlots}</h3>
              <p>Available Slots</p>
            </div>
          </div>
        </div>

        {/* Verification Status */}
        {alumniData.verification_status !== 'verified' && (
          <div className="alert" style={{ background: '#fef3c7', color: '#92400e', marginBottom: '2rem', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <strong>Account Verification Pending:</strong> Your account is under review. 
            Once verified, you can start accepting mentorship requests.
          </div>
        )}

        {/* Pending Mentorship Requests */}
        {pendingRequests.length > 0 && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Pending Mentorship Requests ({pendingRequests.length})</h2>
            </div>
            
            <div className="cards-grid">
              {pendingRequests.map((request) => (
                <div key={request.id} className="card">
                  <div className="mentor-header">
                    <div className="mentor-avatar">
                      {request.student_picture ? (
                        <img src={request.student_picture} alt={request.student_name} />
                      ) : (
                        <FaUsers />
                      )}
                    </div>
                    <div>
                      <h3>{request.student_name}</h3>
                      <p>{request.branch} - {request.graduation_year}</p>
                    </div>
                  </div>
                  
                  <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
                    <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                      "{request.request_message}"
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => handleMentorshipResponse(request.id, 'active')}
                      className="btn btn-success"
                      style={{ flex: 1 }}
                    >
                      <FaCheck /> Accept
                    </button>
                    <button 
                      onClick={() => handleMentorshipResponse(request.id, 'rejected')}
                      className="btn btn-danger"
                      style={{ flex: 1 }}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Mentorships */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Your Mentees</h2>
          </div>
          
          {mentorships.length === 0 ? (
            <div className="empty-state">
              <FaHandshake className="empty-icon" />
              <p>You don't have any active mentees yet</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Pending requests will appear above once students reach out
              </p>
            </div>
          ) : (
            <div className="cards-grid">
              {mentorships.map((mentorship) => (
                <div key={mentorship.id} className="card">
                  <div className="mentor-header">
                    <div className="mentor-avatar">
                      {mentorship.student_picture ? (
                        <img src={mentorship.student_picture} alt={mentorship.student_name} />
                      ) : (
                        <FaUsers />
                      )}
                    </div>
                    <div>
                      <h3>{mentorship.student_name}</h3>
                      <p>{mentorship.branch} - {mentorship.graduation_year}</p>
                    </div>
                  </div>
                  <div className="mentorship-info">
                    <span className="badge badge-success">Active</span>
                    <p>Sessions: {mentorship.sessions_completed || 0}</p>
                  </div>
                  <Link to="/chat" className="btn btn-primary btn-sm">Send Message</Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats & Achievements */}
        <div className="analytics-grid">
          <div className="analytics-card">
            <h3>Your Impact</h3>
            <div className="analytics-stat">
              <span>Total Students Mentored</span>
              <span>{alumniData.total_mentored || 0}</span>
            </div>
            <div className="analytics-stat">
              <span>XP Points Earned</span>
              <span>{alumniData.xp_points || 0}</span>
            </div>
            <div className="analytics-stat">
              <span>Badges Earned</span>
              <span>{badges.length}</span>
            </div>
          </div>

          <div className="analytics-card">
            <h3>Profile Info</h3>
            <div className="analytics-stat">
              <span>Verification Status</span>
              <span className={`badge badge-${alumniData.verification_status === 'verified' ? 'success' : 'warning'}`}>
                {alumniData.verification_status || 'pending'}
              </span>
            </div>
            <div className="analytics-stat">
              <span>Max Mentees</span>
              <span>{alumniData.max_mentees || 5}</span>
            </div>
            <div className="analytics-stat">
              <span>Available Slots</span>
              <span>{availableSlots}</span>
            </div>
          </div>
        </div>

        {/* Recent Badges */}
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

export default AlumniDashboard;



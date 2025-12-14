import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { mentorshipAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { FaSearch, FaLinkedin, FaBriefcase, FaUsers } from 'react-icons/fa';
import './MentorshipPrograms.css';

const MentorshipPrograms = () => {
  const { user, isStudent } = useAuth();
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    expertise: '',
    company: ''
  });

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async () => {
    try {
      const response = await mentorshipAPI.getAvailableMentors(filters);
      setMentors(response.data.mentors);
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestMentorship = async (alumniId) => {
    const message = prompt('Please enter a message for the mentor:');
    if (!message) return;

    try {
      await mentorshipAPI.requestMentorship({ alumniId, message });
      alert('Mentorship request sent successfully!');
    } catch (error) {
      console.error('Error requesting mentorship:', error);
      alert(error.response?.data?.error || 'Failed to send request');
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
      <div className="mentorship-container">
        <div className="mentorship-header">
          <h1>Find Your Mentor</h1>
          <p>Connect with experienced alumni to guide your career journey</p>
        </div>

        {/* Search and Filters */}
        <div className="filters-section card">
          <div className="filter-group">
            <label><FaSearch /> Search by Company</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Google, Microsoft"
              value={filters.company}
              onChange={(e) => setFilters({ ...filters, company: e.target.value })}
            />
          </div>
          <button onClick={fetchMentors} className="btn btn-primary">
            Apply Filters
          </button>
        </div>

        {/* Mentors Grid */}
        <div className="mentors-grid">
          {mentors.map((mentor) => (
            <div key={mentor.id} className="mentor-card card">
              <div className="mentor-card-header">
                <div className="mentor-avatar">
                  {mentor.profile_picture ? (
                    <img src={mentor.profile_picture} alt={mentor.full_name} />
                  ) : (
                    <FaUsers />
                  )}
                </div>
                <div className="mentor-info">
                  <h3>{mentor.full_name}</h3>
                  <p className="mentor-title">
                    <FaBriefcase /> {mentor.job_title}
                  </p>
                  <p className="mentor-company">{mentor.company}</p>
                </div>
              </div>

              <div className="mentor-details">
                <div className="detail-item">
                  <strong>Experience:</strong> {mentor.experience_years} years
                </div>
                <div className="detail-item">
                  <strong>Expertise:</strong>
                  <div className="expertise-tags">
                    {mentor.expertise?.slice(0, 3).map((exp, idx) => (
                      <span key={idx} className="badge badge-primary">{exp}</span>
                    ))}
                  </div>
                </div>
                <div className="detail-item">
                  <strong>Available Slots:</strong> {mentor.available_slots || 0}
                </div>
              </div>

              <div className="mentor-bio">
                {mentor.bio || 'Experienced professional passionate about mentoring.'}
              </div>

              <div className="mentor-actions">
                {mentor.linkedin_url && (
                  <a href={mentor.linkedin_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                    <FaLinkedin /> LinkedIn
                  </a>
                )}
                {isStudent && (
                  <button
                    onClick={() => handleRequestMentorship(mentor.id)}
                    className="btn btn-primary"
                  >
                    Request Mentorship
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {mentors.length === 0 && (
          <div className="empty-state">
            <FaUsers className="empty-icon" />
            <p>No mentors available at the moment</p>
          </div>
        )}
      </div>
    </>
  );
};

export default MentorshipPrograms;



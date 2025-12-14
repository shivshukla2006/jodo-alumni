import React from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaGraduationCap, FaBriefcase } from 'react-icons/fa';

const Profile = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-section">
          <h1><FaUser /> My Profile</h1>
          
          <div style={{ marginTop: '2rem' }}>
            <div className="profile-info">
              <p><FaUser /> <strong>Name:</strong> {user.full_name}</p>
              <p><FaEnvelope /> <strong>Email:</strong> {user.email}</p>
              <p><FaPhone /> <strong>Phone:</strong> {user.phone || 'Not provided'}</p>
              <p><FaGraduationCap /> <strong>Role:</strong> {user.role}</p>
              
              {user.studentData && (
                <>
                  <p><strong>Branch:</strong> {user.studentData.branch}</p>
                  <p><strong>Graduation Year:</strong> {user.studentData.graduation_year}</p>
                  <p><strong>XP Points:</strong> {user.studentData.xp_points}</p>
                </>
              )}
              
              {user.alumniData && (
                <>
                  <p><FaBriefcase /> <strong>Company:</strong> {user.alumniData.company}</p>
                  <p><strong>Position:</strong> {user.alumniData.job_title}</p>
                  <p><strong>Experience:</strong> {user.alumniData.experience_years} years</p>
                  <p><strong>XP Points:</strong> {user.alumniData.xp_points}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;



import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { jobAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { FaBriefcase, FaMapMarkerAlt, FaDollarSign } from 'react-icons/fa';
import './JobReferrals.css';

const JobReferrals = () => {
  const { isStudent } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await jobAPI.getJobReferrals();
      setJobs(response.data.jobReferrals);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId) => {
    const coverLetter = prompt('Please enter your cover letter:');
    if (!coverLetter) return;

    try {
      await jobAPI.applyForJob({
        referralId: jobId,
        coverLetter,
        resumeUrl: 'https://example.com/resume.pdf'
      });
      alert('Application submitted successfully!');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to apply');
    }
  };

  return (
    <>
      <Navbar />
      <div className="jobs-container">
        <div className="jobs-header">
          <h1>Job Referrals</h1>
          <p>Explore opportunities referred by alumni</p>
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <FaBriefcase className="empty-icon" />
            <p>No job referrals available at the moment</p>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map((job) => (
              <div key={job.id} className="job-card card">
                <div className="job-header">
                  <h3>{job.position}</h3>
                  <h4>{job.company}</h4>
                </div>
                <div className="job-details">
                  <p><FaMapMarkerAlt /> {job.location}</p>
                  {job.salary_range && <p><FaDollarSign /> {job.salary_range}</p>}
                  <p>Referred by: {job.alumni_name}</p>
                  <p>Available slots: {job.max_referrals - job.current_applications}</p>
                </div>
                <p className="job-description">{job.job_description}</p>
                {isStudent && (
                  <button onClick={() => handleApply(job.id)} className="btn btn-primary">
                    Apply Now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default JobReferrals;



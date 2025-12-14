import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaGraduationCap, FaPhone } from 'react-icons/fa';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    role: 'student',
    // Student specific
    studentId: '',
    graduationYear: '',
    currentYear: '',
    branch: '',
    // Alumni specific
    company: '',
    jobTitle: '',
    linkedinUrl: '',
    experienceYears: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const additionalData = formData.role === 'student' ? {
      studentId: formData.studentId,
      graduationYear: parseInt(formData.graduationYear),
      currentYear: parseInt(formData.currentYear),
      branch: formData.branch
    } : {
      company: formData.company,
      jobTitle: formData.jobTitle,
      linkedinUrl: formData.linkedinUrl,
      experienceYears: parseInt(formData.experienceYears),
      graduationYear: new Date().getFullYear() - formData.experienceYears
    };

    const result = await register({
      email: formData.email,
      password: formData.password,
      fullName: formData.fullName,
      role: formData.role,
      additionalData
    });
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-container auth-container-large fade-in">
        <div className="auth-header">
          <FaGraduationCap className="auth-logo" />
          <h1>Join JodoAlumni</h1>
          <p>Create your account to get started</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Role Selection */}
          <div className="form-group">
            <label className="form-label">I am a</label>
            <div className="role-selector">
              <label className={`role-option ${formData.role === 'student' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={formData.role === 'student'}
                  onChange={handleChange}
                />
                <span>Student</span>
              </label>
              <label className={`role-option ${formData.role === 'alumni' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="alumni"
                  checked={formData.role === 'alumni'}
                  onChange={handleChange}
                />
                <span>Alumni</span>
              </label>
            </div>
          </div>

          {/* Basic Information */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                <FaUser /> Full Name
              </label>
              <input
                type="text"
                name="fullName"
                className="form-input"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <FaPhone /> Phone
              </label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <FaEnvelope /> Email Address
            </label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                <FaLock /> Password
              </label>
              <input
                type="password"
                name="password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <FaLock /> Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                className="form-input"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
                required
              />
            </div>
          </div>

          {/* Student Specific Fields */}
          {formData.role === 'student' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Student ID</label>
                  <input
                    type="text"
                    name="studentId"
                    className="form-input"
                    value={formData.studentId}
                    onChange={handleChange}
                    placeholder="e.g., STU2023"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Branch</label>
                  <select
                    name="branch"
                    className="form-input"
                    value={formData.branch}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Branch</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Current Year</label>
                  <select
                    name="currentYear"
                    className="form-input"
                    value={formData.currentYear}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Expected Graduation</label>
                  <input
                    type="number"
                    name="graduationYear"
                    className="form-input"
                    value={formData.graduationYear}
                    onChange={handleChange}
                    placeholder="e.g., 2025"
                    required
                  />
                </div>
              </div>
            </>
          )}

          {/* Alumni Specific Fields */}
          {formData.role === 'alumni' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input
                    type="text"
                    name="company"
                    className="form-input"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Current company"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input
                    type="text"
                    name="jobTitle"
                    className="form-input"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    placeholder="Current position"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">LinkedIn Profile</label>
                  <input
                    type="url"
                    name="linkedinUrl"
                    className="form-input"
                    value={formData.linkedinUrl}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/yourprofile"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Years of Experience</label>
                  <input
                    type="number"
                    name="experienceYears"
                    className="form-input"
                    value={formData.experienceYears}
                    onChange={handleChange}
                    placeholder="e.g., 5"
                    required
                  />
                </div>
              </div>
            </>
          )}

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign in here</Link></p>
          <Link to="/" className="back-link">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;



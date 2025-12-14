import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaGraduationCap, FaBars, FaTimes, FaUser, FaSignOutAlt } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    return `/${user.role}-dashboard`;
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
          <FaGraduationCap className="brand-icon" />
          <span>JodoAlumni</span>
        </Link>

        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <div className="navbar-links">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            {isAuthenticated && (
              <>
                <Link to={getDashboardLink()} onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
                <Link to="/mentorship" onClick={() => setMobileMenuOpen(false)}>Mentorship</Link>
                <Link to="/jobs" onClick={() => setMobileMenuOpen(false)}>Jobs</Link>
                <Link to="/leaderboard" onClick={() => setMobileMenuOpen(false)}>Leaderboard</Link>
                <Link to="/chat" onClick={() => setMobileMenuOpen(false)}>Chat</Link>
              </>
            )}
            <Link to="/about" onClick={() => setMobileMenuOpen(false)}>About</Link>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
          </div>

          <div className="navbar-actions">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="profile-link" onClick={() => setMobileMenuOpen(false)}>
                  <FaUser />
                  <span>{user.full_name}</span>
                </Link>
                <button onClick={handleLogout} className="btn btn-outline">
                  <FaSignOutAlt />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;



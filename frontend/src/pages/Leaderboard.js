import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { gamificationAPI } from '../utils/api';
import { FaTrophy, FaMedal, FaStar } from 'react-icons/fa';
import './Leaderboard.css';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [filter]);

  const fetchLeaderboard = async () => {
    try {
      const response = await gamificationAPI.getLeaderboard({ role: filter });
      setLeaderboard(response.data.leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <FaTrophy style={{ color: '#FFD700' }} />;
    if (rank === 2) return <FaMedal style={{ color: '#C0C0C0' }} />;
    if (rank === 3) return <FaMedal style={{ color: '#CD7F32' }} />;
    return <FaStar />;
  };

  return (
    <>
      <Navbar />
      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <h1><FaTrophy /> Leaderboard</h1>
          <p>Top performers in the JodoAlumni community</p>
        </div>

        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-tab ${filter === 'student' ? 'active' : ''}`}
            onClick={() => setFilter('student')}
          >
            Students
          </button>
          <button
            className={`filter-tab ${filter === 'alumni' ? 'active' : ''}`}
            onClick={() => setFilter('alumni')}
          >
            Alumni
          </button>
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : (
          <div className="leaderboard-list">
            {leaderboard.map((user) => (
              <div key={user.id} className="leaderboard-item card">
                <div className="rank-badge">
                  {getRankIcon(user.rank)}
                  <span>#{user.rank}</span>
                </div>
                <div className="user-info">
                  <h3>{user.full_name}</h3>
                  <p>{user.role === 'student' ? `Level ${user.level}` : `${user.total_mentored} students mentored`}</p>
                </div>
                <div className="xp-badge">
                  <span className="xp-amount">{user.xp_points}</span>
                  <span className="xp-label">XP</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Leaderboard;



import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { adminAPI } from '../utils/api';
import { FaUsers, FaHandshake, FaDollarSign, FaBriefcase, FaChartLine } from 'react-icons/fa';
import './Dashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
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

  const userStats = stats?.users?.reduce((acc, curr) => {
    acc[curr.role] = curr.count;
    acc[`${curr.role}_active`] = curr.active_count;
    return acc;
  }, {});

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>System overview and analytics</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
              <FaUsers />
            </div>
            <div className="stat-info">
              <h3>{(userStats?.student || 0) + (userStats?.alumni || 0)}</h3>
              <p>Total Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
              <FaHandshake />
            </div>
            <div className="stat-info">
              <h3>{stats?.mentorships?.reduce((sum, m) => sum + parseInt(m.count), 0) || 0}</h3>
              <p>Total Mentorships</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #4facfe, #00f2fe)' }}>
              <FaDollarSign />
            </div>
            <div className="stat-info">
              <h3>₹{parseFloat(stats?.payments?.total_amount || 0).toFixed(0)}</h3>
              <p>Total Fundraised</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fa709a, #fee140)' }}>
              <FaBriefcase />
            </div>
            <div className="stat-info">
              <h3>{stats?.placements?.total_placements || 0}</h3>
              <p>Total Placements</p>
            </div>
          </div>
        </div>

        {/* User Statistics */}
        <div className="analytics-grid">
          <div className="analytics-card">
            <h3><FaUsers /> User Statistics</h3>
            <div className="analytics-stat">
              <span>Total Students</span>
              <span>{userStats?.student || 0}</span>
            </div>
            <div className="analytics-stat">
              <span>Active Students</span>
              <span>{userStats?.student_active || 0}</span>
            </div>
            <div className="analytics-stat">
              <span>Total Alumni</span>
              <span>{userStats?.alumni || 0}</span>
            </div>
            <div className="analytics-stat">
              <span>Active Alumni</span>
              <span>{userStats?.alumni_active || 0}</span>
            </div>
          </div>

          <div className="analytics-card">
            <h3><FaHandshake /> Mentorship Analytics</h3>
            {stats?.mentorships?.map((m) => (
              <div key={m.status} className="analytics-stat">
                <span>{m.status.charAt(0).toUpperCase() + m.status.slice(1)}</span>
                <span>{m.count}</span>
              </div>
            ))}
          </div>

          <div className="analytics-card">
            <h3><FaDollarSign /> Fundraising</h3>
            <div className="analytics-stat">
              <span>Total Donations</span>
              <span>{stats?.payments?.total_donations || 0}</span>
            </div>
            <div className="analytics-stat">
              <span>Total Amount</span>
              <span>₹{parseFloat(stats?.payments?.total_amount || 0).toFixed(2)}</span>
            </div>
            <div className="analytics-stat">
              <span>Average Donation</span>
              <span>₹{parseFloat(stats?.payments?.avg_amount || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="analytics-card">
            <h3><FaBriefcase /> Placement Stats</h3>
            <div className="analytics-stat">
              <span>Total Placements</span>
              <span>{stats?.placements?.total_placements || 0}</span>
            </div>
            <div className="analytics-stat">
              <span>Average Package</span>
              <span>₹{parseFloat(stats?.placements?.avg_package || 0).toFixed(2)} LPA</span>
            </div>
            <div className="analytics-stat">
              <span>PPO Count</span>
              <span>{stats?.placements?.ppo_count || 0}</span>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="dashboard-section">
          <h2><FaChartLine /> Recent Activities</h2>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Type</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentActivities?.slice(0, 10).map((activity) => (
                  <tr key={activity._id}>
                    <td>User #{activity.userId}</td>
                    <td>{activity.action}</td>
                    <td><span className="badge badge-primary">{activity.userRole}</span></td>
                    <td>{new Date(activity.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;



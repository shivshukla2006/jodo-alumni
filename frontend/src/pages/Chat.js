import React from 'react';
import Navbar from '../components/Navbar';
import { FaComments } from 'react-icons/fa';

const Chat = () => {
  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-section">
          <h1><FaComments /> Chat</h1>
          <div className="empty-state">
            <FaComments className="empty-icon" />
            <p>Chat functionality - Coming Soon!</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Real-time messaging with Socket.io integration
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chat;



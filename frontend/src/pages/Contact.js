import React from 'react';
import Navbar from '../components/Navbar';
import { FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';

const Contact = () => {
  return (
    <>
      <Navbar />
      <div className="container" style={{ padding: '3rem 1rem' }}>
        <div className="card" style={{ maxWidth: '700px', margin: '0 auto', padding: '3rem' }}>
          <h1>Contact Us</h1>
          <div style={{ marginTop: '2rem' }}>
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <FaEnvelope style={{ fontSize: '1.5rem', color: 'var(--primary-color)' }} />
              <div>
                <strong>Email</strong>
                <p>info@jodoalumni.com</p>
              </div>
            </div>
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <FaPhone style={{ fontSize: '1.5rem', color: 'var(--primary-color)' }} />
              <div>
                <strong>Phone</strong>
                <p>+91 12345 67890</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <FaMapMarkerAlt style={{ fontSize: '1.5rem', color: 'var(--primary-color)' }} />
              <div>
                <strong>Address</strong>
                <p>Bangalore, India</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;



import React from 'react';
import Navbar from '../components/Navbar';

const About = () => {
  return (
    <>
      <Navbar />
      <div className="container" style={{ padding: '3rem 1rem' }}>
        <div className="card" style={{ maxWidth: '900px', margin: '0 auto', padding: '3rem' }}>
          <h1>About JodoAlumni</h1>
          <p style={{ marginTop: '1rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
            JodoAlumni is a comprehensive alumni management and mentorship platform designed to bridge
            the gap between students and alumni. Our mission is to create meaningful connections that
            foster career growth, knowledge sharing, and community building.
          </p>
          <h2 style={{ marginTop: '2rem' }}>Our Vision</h2>
          <p style={{ marginTop: '1rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
            To create the most engaging and effective alumni-student network that empowers the next
            generation through mentorship, resources, and opportunities.
          </p>
        </div>
      </div>
    </>
  );
};

export default About;



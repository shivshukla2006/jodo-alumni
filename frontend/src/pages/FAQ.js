import React from 'react';
import Navbar from '../components/Navbar';

const FAQ = () => {
  const faqs = [
    {
      question: 'How do I find a mentor?',
      answer: 'Navigate to the Mentorship page, browse available mentors, and send a mentorship request with your goals.'
    },
    {
      question: 'How does the XP system work?',
      answer: 'You earn XP points by completing mentorships, participating in events, and contributing to the community. Higher XP increases your rank on the leaderboard.'
    },
    {
      question: 'Can alumni mentor multiple students?',
      answer: 'Yes, alumni can mentor up to 5 students simultaneously. They can adjust this limit in their profile settings.'
    },
    {
      question: 'How do micro-scholarships work?',
      answer: 'Alumni can donate to students through our secure Razorpay integration. The funds go directly to deserving students.'
    }
  ];

  return (
    <>
      <Navbar />
      <div className="container" style={{ padding: '3rem 1rem' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Frequently Asked Questions</h1>
          {faqs.map((faq, index) => (
            <div key={index} className="card" style={{ marginBottom: '1.5rem', padding: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>{faq.question}</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default FAQ;



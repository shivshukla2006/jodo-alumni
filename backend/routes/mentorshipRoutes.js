const express = require('express');
const router = express.Router();
const {
  requestMentorship,
  respondToMentorship,
  getMentorships,
  completeMentorship,
  getAvailableMentors
} = require('../controllers/mentorshipController');
const { authenticate, authorize } = require('../middleware/auth');

// Get available mentors (public/student)
router.get('/mentors', authenticate, getAvailableMentors);

// Request mentorship (student only)
router.post('/request', authenticate, authorize('student'), requestMentorship);

// Respond to mentorship (alumni only)
router.post('/respond', authenticate, authorize('alumni'), respondToMentorship);

// Get user's mentorships
router.get('/my-mentorships', authenticate, getMentorships);

// Complete mentorship
router.post('/complete', authenticate, completeMentorship);

module.exports = router;



const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  verifyAlumni,
  getAllUsers,
  toggleUserStatus,
  getPlacementAnalytics,
  getMentorshipAnalytics
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes are admin only
router.use(authenticate, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.put('/users/:userId/toggle-status', toggleUserStatus);

// Alumni verification
router.post('/verify-alumni', verifyAlumni);

// Analytics
router.get('/analytics/placements', getPlacementAnalytics);
router.get('/analytics/mentorships', getMentorshipAnalytics);

module.exports = router;



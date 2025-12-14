const express = require('express');
const router = express.Router();
const {
  getLeaderboard,
  getUserBadges,
  awardBadge,
  addXP,
  getAllBadges,
  getAchievementHistory
} = require('../controllers/gamificationController');
const { authenticate, authorize } = require('../middleware/auth');

// Public/authenticated routes
router.get('/leaderboard', getLeaderboard);
router.get('/badges', getAllBadges);

// Protected routes
router.get('/my-badges', authenticate, getUserBadges);
router.get('/achievements', authenticate, getAchievementHistory);

// Admin only routes
router.post('/award-badge', authenticate, authorize('admin'), awardBadge);
router.post('/add-xp', authenticate, authorize('admin'), addXP);

module.exports = router;



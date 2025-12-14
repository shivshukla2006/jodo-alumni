const express = require('express');
const router = express.Router();
const {
  createJobReferral,
  getJobReferrals,
  applyForJob,
  getMyApplications,
  updateApplicationStatus
} = require('../controllers/jobController');
const { authenticate, authorize } = require('../middleware/auth');

// Get job referrals (authenticated users)
router.get('/', authenticate, getJobReferrals);

// Create job referral (alumni only)
router.post('/create', authenticate, authorize('alumni'), createJobReferral);

// Apply for job (student only)
router.post('/apply', authenticate, authorize('student'), applyForJob);

// Get my applications (student)
router.get('/my-applications', authenticate, authorize('student'), getMyApplications);

// Update application status (alumni)
router.put('/applications/:applicationId', authenticate, authorize('alumni'), updateApplicationStatus);

module.exports = router;



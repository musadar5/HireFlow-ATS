const express = require('express');
const router = express.Router();
const {
    applyForJob,
    getJobApplications,
    getMyApplications,
    updateApplicationStatus,
    getApplicationStats
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../config/cloudinary');

// Candidate routes
router.post('/:jobId', protect, authorize('candidate'), upload.single('resume'), applyForJob);
router.get('/me', protect, authorize('candidate'), getMyApplications);

// Recruiter routes
router.get('/stats', protect, authorize('recruiter'), getApplicationStats); // Must be before /job/:jobId to avoid collision with :jobId param
router.get('/job/:jobId', protect, authorize('recruiter'), getJobApplications);
router.put('/:id/status', protect, authorize('recruiter'), updateApplicationStatus);

module.exports = router;

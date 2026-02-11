const express = require('express');
const router = express.Router();
const {
    getJobs,
    createJob,
    updateJob,
    deleteJob,
    getJobById,
    getRecruiterJobs
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(getJobs)
    .post(protect, authorize('recruiter'), createJob);

router.route('/recruiter/me').get(protect, authorize('recruiter'), getRecruiterJobs);

router.route('/:id')
    .get(getJobById)
    .put(protect, authorize('recruiter'), updateJob)
    .delete(protect, authorize('recruiter'), deleteJob);

module.exports = router;

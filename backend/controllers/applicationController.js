const Application = require('../models/applicationModel');
const Job = require('../models/jobModel');
const mongoose = require('mongoose');

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private (Candidate only)
const applyForJob = async (req, res, next) => {
    try {
        const { jobId } = req.params;

        // Check if file is uploaded
        if (!req.file) {
            res.status(400);
            throw new Error('Please upload a resume');
        }

        const job = await Job.findById(jobId);
        if (!job) {
            res.status(404);
            throw new Error('Job not found');
        }

        // Check if already applied
        const alreadyApplied = await Application.findOne({
            jobId,
            candidateId: req.user.id
        });

        if (alreadyApplied) {
            res.status(400);
            throw new Error('You have already applied for this job');
        }

        // Simulate AI Scoring (60-95%)
        const mockAiScore = Math.floor(Math.random() * 36) + 60;

        const application = await Application.create({
            jobId,
            candidateId: req.user.id,
            resumeUrl: req.file.path,
            aiScore: mockAiScore
        });

        res.status(201).json(application);
    } catch (error) {
        next(error);
    }
};

// @desc    Get applications for a job
// @route   GET /api/applications/job/:jobId
// @access  Private (Recruiter only)
const getJobApplications = async (req, res, next) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findById(jobId);

        if (!job) {
            res.status(404);
            throw new Error('Job not found');
        }

        // Ensure recruiter owns the job
        if (job.recruiterId.toString() !== req.user.id) {
            res.status(401);
            throw new Error('Not authorized to view these applications');
        }

        const applications = await Application.find({ jobId })
            .populate('candidateId', 'name email profile')
            .sort({ createdAt: -1 });

        res.status(200).json(applications);
    } catch (error) {
        next(error);
    }
};

// @desc    Get my applications
// @route   GET /api/applications/me
// @access  Private (Candidate only)
const getMyApplications = async (req, res, next) => {
    try {
        const applications = await Application.find({ candidateId: req.user.id })
            .populate('jobId', 'title company location status')
            .sort({ createdAt: -1 });

        res.status(200).json(applications);
    } catch (error) {
        next(error);
    }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Recruiter only)
const updateApplicationStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const application = await Application.findById(req.params.id).populate('jobId');

        if (!application) {
            res.status(404);
            throw new Error('Application not found');
        }

        // Check if recruiter owns the job associated with this application
        if (application.jobId.recruiterId.toString() !== req.user.id) {
            res.status(401);
            throw new Error('Not authorized to update this application');
        }

        application.status = status;
        await application.save();

        res.status(200).json(application);
    } catch (error) {
        next(error);
    }
};

// @desc    Get application stats for recruiter
// @route   GET /api/applications/stats
// @access  Private (Recruiter only)
const getApplicationStats = async (req, res, next) => {
    try {
        // Find all jobs created by this recruiter
        const jobs = await Job.find({ recruiterId: req.user.id }).select('_id');
        const jobIds = jobs.map(job => job._id);

        // Aggregate stats
        const stats = await Application.aggregate([
            { $match: { jobId: { $in: jobIds } } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // Format stats for frontend
        const formattedStats = stats.map(item => ({
            name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
            count: item.count
        }));

        // Calculate total applications
        const totalApplications = formattedStats.reduce((acc, curr) => acc + curr.count, 0);

        res.status(200).json({ stats: formattedStats, totalApplications });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    applyForJob,
    getJobApplications,
    getMyApplications,
    updateApplicationStatus,
    getApplicationStats
};

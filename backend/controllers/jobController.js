const Job = require('../models/jobModel');
const Application = require('../models/applicationModel');

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res, next) => {
    try {
        const jobs = await Job.find({ status: 'open' }).sort({ createdAt: -1 });
        res.status(200).json(jobs);
    } catch (error) {
        next(error);
    }
};

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id).populate('recruiterId', 'name email companyName');

        if (!job) {
            res.status(404);
            throw new Error('Job not found');
        }

        res.status(200).json(job);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private (Recruiter only)
const createJob = async (req, res, next) => {
    try {
        const { title, description, company, location, type, salaryRange } = req.body;

        if (!title || !description || !company || !location || !type) {
            res.status(400);
            throw new Error('Please add all required fields');
        }

        const job = await Job.create({
            title,
            description,
            company,
            location,
            type,
            salaryRange,
            recruiterId: req.user.id
        });

        res.status(201).json(job);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private (Recruiter only)
const updateJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            res.status(404);
            throw new Error('Job not found');
        }

        // Check user
        if (!req.user) {
            res.status(401);
            throw new Error('User not found');
        }

        // Make sure the logged in user matches the job poster
        if (job.recruiterId.toString() !== req.user.id) {
            res.status(401);
            throw new Error('User not authorized');
        }

        const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        });

        res.status(200).json(updatedJob);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private (Recruiter only)
const deleteJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            res.status(404);
            throw new Error('Job not found');
        }

        if (!req.user) {
            res.status(401);
            throw new Error('User not found');
        }

        if (job.recruiterId.toString() !== req.user.id) {
            res.status(401);
            throw new Error('User not authorized');
        }

        // Optional: Delete applications associated with this job
        await Application.deleteMany({ jobId: job._id });

        await job.deleteOne();

        res.status(200).json({ id: req.params.id });
    } catch (error) {
        next(error);
    }
};

// @desc    Get recruiter jobs
// @route   GET /api/jobs/recruiter/me
// @access  Private (Recruiter only)
const getRecruiterJobs = async (req, res, next) => {
    try {
        const jobs = await Job.find({ recruiterId: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(jobs);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getJobs,
    getJobById,
    createJob,
    updateJob,
    deleteJob,
    getRecruiterJobs
};

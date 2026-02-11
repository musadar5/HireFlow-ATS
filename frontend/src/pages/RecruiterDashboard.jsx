import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, Users, Briefcase, Eye } from 'lucide-react';
import { toast } from 'sonner';
import Skeleton from '../components/Skeleton';

const RecruiterDashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState({ totalJobs: 0, totalApplications: 0 });
    const [chartData, setChartData] = useState([]);
    const [showPostJob, setShowPostJob] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        company: '',
        location: '',
        type: 'Full-time',
        minSalary: '',
        maxSalary: ''
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [jobsRes, statsRes] = await Promise.all([
                api.get('/jobs/recruiter/me'),
                api.get('/applications/stats')
            ]);

            setJobs(jobsRes.data);
            setStats({
                totalJobs: jobsRes.data.length,
                totalApplications: statsRes.data.totalApplications
            });
            setChartData(statsRes.data.stats);
            setLoading(false);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load dashboard data');
            setLoading(false);
        }
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                salaryRange: {
                    min: Number(formData.minSalary),
                    max: Number(formData.maxSalary)
                }
            };
            await api.post('/jobs', payload);
            setShowPostJob(false);
            setFormData({
                title: '', description: '', company: '', location: '', type: 'Full-time', minSalary: '', maxSalary: ''
            });
            toast.success('Job posted successfully!');
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error('Failed to create job');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (loading) {
        return (
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-10 w-32" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-32 rounded-lg" />
                    <Skeleton className="h-32 rounded-lg" />
                    <Skeleton className="h-32 rounded-lg" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-24 rounded-lg" />
                        <Skeleton className="h-24 rounded-lg" />
                    </div>
                    <Skeleton className="h-80 rounded-lg" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
                <button
                    onClick={() => setShowPostJob(!showPostJob)}
                    className="btn-primary flex items-center"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Post New Job
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card flex items-center">
                    <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                        <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm">Active Jobs</p>
                        <p className="text-2xl font-bold">{stats.totalJobs}</p>
                    </div>
                </div>
                <div className="card flex items-center">
                    <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm">Total Applications</p>
                        <p className="text-2xl font-bold">{stats.totalApplications}</p>
                    </div>
                </div>
            </div>

            {showPostJob && (
                <div className="card bg-gray-50 border-gray-200">
                    <h2 className="text-xl font-bold mb-4">Post a New Job</h2>
                    <form onSubmit={handleCreateJob} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="title" placeholder="Job Title" required className="input-field" onChange={handleChange} value={formData.title} />
                        <input name="company" placeholder="Company Name" required className="input-field" onChange={handleChange} value={formData.company} />
                        <input name="location" placeholder="Location" required className="input-field" onChange={handleChange} value={formData.location} />
                        <select name="type" className="input-field bg-white" onChange={handleChange} value={formData.type}>
                            <option>Full-time</option>
                            <option>Part-time</option>
                            <option>Contract</option>
                            <option>Internship</option>
                        </select>
                        <input name="minSalary" type="number" placeholder="Min Salary" className="input-field" onChange={handleChange} value={formData.minSalary} />
                        <input name="maxSalary" type="number" placeholder="Max Salary" className="input-field" onChange={handleChange} value={formData.maxSalary} />
                        <textarea name="description" placeholder="Job Description" required className="input-field md:col-span-2 h-32" onChange={handleChange} value={formData.description}></textarea>
                        <div className="md:col-span-2 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowPostJob(false)} className="btn-secondary">Cancel</button>
                            <button type="submit" className="btn-primary">Post Job</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Job List */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-gray-800">Your Job Postings</h2>
                    {jobs.length === 0 ? (
                        <p className="text-gray-500">No jobs posted yet.</p>
                    ) : (
                        jobs.map(job => (
                            <div key={job._id} className="card hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-lg">{job.title}</h3>
                                        <p className="text-gray-600 text-sm">{job.company} • {job.location}</p>
                                        <span className={`inline-block mt-2 px-2 py-1 text-xs rounded-full ${job.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {job.status}
                                        </span>
                                    </div>
                                    <Link to={`/job/${job._id}/applications`} className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
                                        <Eye className="w-4 h-4 mr-1" />
                                        View Applications
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Analytics Charts */}
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Hiring Funnel</h2>
                    <div className="h-64 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Bar Chart Overview */}
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#3b82f6" name="Candidates" />
                            </BarChart>
                        </ResponsiveContainer>

                        {/* Conversion Funnel Text equivalent (easier to read than small funnel charts) */}
                        <div className="flex flex-col justify-center space-y-4 px-4 border-l border-gray-100">
                            <h3 className="font-semibold text-gray-500 uppercase text-xs tracking-wider">Conversion Pipeline</h3>
                            {['Applied', 'Shortlisted', 'Interview', 'Hired'].map((stage, idx) => {
                                const dataItem = chartData.find(d => d.name === stage);
                                const count = dataItem ? dataItem.count : 0;
                                const prevCount = idx > 0 ? (chartData.find(d => d.name === ['Applied', 'Shortlisted', 'Interview', 'Hired'][idx - 1])?.count || 1) : count;
                                const percentage = idx === 0 ? 100 : Math.round((count / (prevCount || 1)) * 100);

                                return (
                                    <div key={stage} className="relative">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-medium text-gray-700">{stage}</span>
                                            <span className="text-sm font-bold text-gray-900">{count}</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full ${['bg-blue-500', 'bg-yellow-500', 'bg-purple-500', 'bg-green-500'][idx]}`}
                                                style={{ width: `${idx === 0 ? 100 : Math.min(percentage, 100)}%` }}
                                            ></div>
                                        </div>
                                        {idx > 0 && (
                                            <p className="text-xs text-gray-400 mt-1 text-right">{percentage}% conversion</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecruiterDashboard;

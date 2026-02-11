import { useState, useEffect } from 'react';
import api from '../utils/axios';
import { Search, MapPin, DollarSign, Briefcase, Upload, Check, Clock } from 'lucide-react';
import { toast } from 'sonner';
import Skeleton from '../components/Skeleton';
import FileUpload from '../components/FileUpload';

const CandidateDashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [activeTab, setActiveTab] = useState('browse');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedJob, setSelectedJob] = useState(null);
    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [jobsRes, appsRes] = await Promise.all([
                api.get('/jobs'),
                api.get('/applications/me')
            ]);
            setJobs(jobsRes.data);
            setMyApplications(appsRes.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load data');
            setLoading(false);
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        if (!resume) return toast.error('Please upload a resume');

        const formData = new FormData();
        formData.append('resume', resume);

        setSubmitting(true);
        try {
            await api.post(`/applications/${selectedJob._id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Applied successfully!');
            setSelectedJob(null);
            setResume(null);

            // Refresh applications without full page reload
            const { data } = await api.get('/applications/me');
            setMyApplications(data);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to apply');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredJobs = jobs.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (status) => {
        const colors = {
            applied: 'bg-blue-100 text-blue-800',
            shortlisted: 'bg-yellow-100 text-yellow-800',
            interview: 'bg-purple-100 text-purple-800',
            hired: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800'
        };
        return (
            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${colors[status] || 'bg-gray-100'}`}>
                {status}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex space-x-4 border-b border-gray-200 pb-2">
                    <Skeleton className="h-8 w-32" />
                    <Skeleton className="h-8 w-32" />
                </div>
                <div className="relative">
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="card h-64 flex flex-col justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                                <div className="space-y-1 mt-4">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-2/3" />
                                </div>
                            </div>
                            <Skeleton className="h-10 w-full" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex space-x-4 border-b border-gray-200">
                <button
                    className={`pb-2 px-4 transition-colors ${activeTab === 'browse' ? 'border-b-2 border-blue-600 text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('browse')}
                >
                    Browse Jobs
                </button>
                <button
                    className={`pb-2 px-4 transition-colors ${activeTab === 'applications' ? 'border-b-2 border-blue-600 text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('applications')}
                >
                    My Applications
                </button>
            </div>

            {activeTab === 'browse' ? (
                <div className="space-y-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search jobs by title, company, or location..."
                            className="input-field pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredJobs.map(job => (
                            <div key={job._id} className="card hover:shadow-lg transition-all hover:-translate-y-1 bg-white flex flex-col justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                                    <p className="text-blue-600 font-medium mb-2">{job.company}</p>
                                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                                        <div className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> {job.location}</div>
                                        <div className="flex items-center"><Briefcase className="w-4 h-4 mr-2" /> {job.type}</div>
                                        {job.salaryRange && (
                                            <div className="flex items-center"><DollarSign className="w-4 h-4 mr-2" /> ${job.salaryRange.min} - ${job.salaryRange.max}</div>
                                        )}
                                    </div>
                                    <p className="text-gray-500 text-sm line-clamp-3 mb-4">{job.description}</p>
                                </div>
                                <button
                                    onClick={() => setSelectedJob(job)}
                                    className="w-full btn-primary"
                                >
                                    Apply Now
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {/* My Applications List */}
                    <div className="divide-y divide-gray-200">
                        {myApplications.length === 0 ? (
                            <p className="p-6 text-center text-gray-500">You haven't applied to any jobs yet.</p>
                        ) : (
                            myApplications.map(app => (
                                <div key={app._id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-gray-50 transition-colors">
                                    <div className="mb-4 md:mb-0">
                                        <h3 className="text-lg font-bold text-gray-900">{app.jobId.title}</h3>
                                        <p className="text-gray-600">{app.jobId.company} • {app.jobId.location}</p>
                                        <div className="flex items-center text-sm text-gray-400 mt-1">
                                            <Clock className="w-4 h-4 mr-1" /> Applied on {new Date(app.appliedAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {getStatusBadge(app.status)}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Application Modal */}
            {selectedJob && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold mb-4">Apply for {selectedJob.title}</h2>
                        <p className="text-gray-600 mb-6">At {selectedJob.company}</p>

                        <form onSubmit={handleApply} className="space-y-4">
                            <FileUpload
                                selectedFile={resume}
                                onFileSelect={setResume}
                                onClear={() => setResume(null)}
                            />

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => { setSelectedJob(null); setResume(null); }}
                                    className="btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting || !resume}
                                    className="btn-primary"
                                >
                                    {submitting ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CandidateDashboard;

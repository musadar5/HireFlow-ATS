import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/axios';
import { FileText, User, LayoutGrid, List } from 'lucide-react';
import KanbanBoard from '../components/KanbanBoard';
import { toast } from 'sonner';

const JobApplications = () => {
    const { jobId } = useParams();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('board'); // Default to board view

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await api.get(`/applications/job/${jobId}`);
                setApplications(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load applications');
                setLoading(false);
            }
        };
        fetchData();
    }, [jobId]);

    const updateStatus = async (appId, newStatus) => {
        try {
            // Optimistic update locally first
            setApplications(prev => prev.map(app =>
                app._id === appId ? { ...app, status: newStatus } : app
            ));

            await api.put(`/applications/${appId}/status`, { status: newStatus });
            toast.success('Status updated');
        } catch (error) {
            console.error('Failed to update status', error);
            toast.error('Failed to update status');
            // Revert changes if needed (omitted for brevity)
        }
    };

    if (loading) return <div>Loading applications...</div>;

    const getStatusColor = (status) => {
        switch (status) {
            case 'hired': return 'bg-green-100 text-green-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            case 'interview': return 'bg-purple-100 text-purple-800';
            case 'shortlisted': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Applications</h1>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1 flex">
                    <button
                        onClick={() => setViewMode('board')}
                        className={`p-2 rounded-md transition-colors ${viewMode === 'board' ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
                        title="Board View"
                    >
                        <LayoutGrid className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => setViewMode('table')}
                        className={`p-2 rounded-md transition-colors ${viewMode === 'table' ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
                        title="Table View"
                    >
                        <List className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {viewMode === 'board' ? (
                <div className="flex-1 overflow-hidden">
                    <KanbanBoard applications={applications} onStatusUpdate={updateStatus} />
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white rounded-lg shadow overflow-hidden">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resume</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {applications.map((app) => (
                                <tr key={app._id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                                                <User className="h-6 w-6 text-gray-500" />
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{app.candidateId.name}</div>
                                                <div className="text-sm text-gray-500">{app.candidateId.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(app.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-900 flex items-center">
                                            <FileText className="w-4 h-4 mr-1" /> View PDF
                                        </a>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(app.status)}`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <select
                                            value={app.status}
                                            onChange={(e) => updateStatus(app._id, e.target.value)}
                                            className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                        >
                                            <option value="applied">Applied</option>
                                            <option value="shortlisted">Shortlisted</option>
                                            <option value="interview">Interview</option>
                                            <option value="hired">Hired</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {applications.length === 0 && (
                        <div className="p-6 text-center text-gray-500">No applications found for this job yet.</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default JobApplications;

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Briefcase, User, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <Link to="/" className="flex-shrink-0 flex items-center text-blue-600 font-bold text-xl">
                            <Briefcase className="w-6 h-6 mr-2" />
                            JobTrack
                        </Link>
                    </div>
                    <div className="flex items-center space-x-4">
                        {user ? (
                            <>
                                <Link
                                    to={user.role === 'recruiter' ? '/recruiter-dashboard' : '/candidate-dashboard'}
                                    className="text-gray-600 hover:text-blue-600 flex items-center"
                                >
                                    <LayoutDashboard className="w-4 h-4 mr-1" />
                                    Dashboard
                                </Link>
                                <div className="flex items-center text-gray-700">
                                    <User className="w-4 h-4 mr-1" />
                                    <span className="mr-4">{user.name} ({user.role})</span>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="text-red-500 hover:text-red-700 flex items-center"
                                >
                                    <LogOut className="w-4 h-4 mr-1" />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-600 hover:text-blue-600">Login</Link>
                                <Link to="/register" className="btn-primary">Get Started</Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, Briefcase, TrendingUp } from 'lucide-react';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="space-y-16 py-8">
            {/* Hero Section */}
            <section className="text-center space-y-6">
                <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight">
                    Find Your <span className="text-blue-600">Dream Job</span> Today
                </h1>
                <p className="max-w-2xl mx-auto text-xl text-gray-500">
                    Connecting top talents with the best companies. Simple, fast, and effective.
                </p>
                <div className="flex justify-center gap-4">
                    {user ? (
                        <Link
                            to={user.role === 'recruiter' ? '/recruiter-dashboard' : '/candidate-dashboard'}
                            className="btn-primary text-lg px-8 py-3"
                        >
                            Go to Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link to="/register" className="btn-primary text-lg px-8 py-3">
                                Get Started
                            </Link>
                            <Link to="/login" className="btn-secondary text-lg px-8 py-3">
                                Login
                            </Link>
                        </>
                    )}
                </div>
            </section>

            {/* Features */}
            <section className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                <div className="card text-center hover:shadow-md transition-shadow">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                            <Search className="w-8 h-8" />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Smart Search</h3>
                    <p className="text-gray-600">Filter jobs by location, industry, and salary to find the perfect match.</p>
                </div>
                <div className="card text-center hover:shadow-md transition-shadow">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-green-100 rounded-full text-green-600">
                            <Briefcase className="w-8 h-8" />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Top Companies</h3>
                    <p className="text-gray-600">Apply to the most innovative and rapidly growing companies.</p>
                </div>
                <div className="card text-center hover:shadow-md transition-shadow">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                            <TrendingUp className="w-8 h-8" />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Track Progress</h3>
                    <p className="text-gray-600">Stay updated on your application status in real-time.</p>
                </div>
            </section>
        </div>
    );
};

export default Home;

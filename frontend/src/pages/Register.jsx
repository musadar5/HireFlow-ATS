import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Briefcase } from 'lucide-react';
import { toast } from 'sonner';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'candidate',
    });
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await register(formData);
            toast.success('Registration successful! Welcome aboard.');
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to regester');
        }
    };

    return (
        <div className="flex justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Create Account
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Join as a candidate or recruiter
                    </p>
                </div>
                {error && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm text-center">
                        {error}
                    </div>
                )}
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm space-y-4">
                        <div className="relative">
                            <User className="absolute left-3 top-3 text-gray-400 w-5 h-5 " />
                            <input
                                name="name"
                                type="text"
                                required
                                className="input-field pl-12"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={handleChange}

                            />
                        </div>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 text-gray-400 w-5 h-5 " />
                            <input
                                name="email"
                                type="email"
                                required
                                className="input-field pl-12"
                                placeholder="Email address"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-gray-400 w-5 h-5 " />
                            <input
                                name="password"
                                type="password"
                                required
                                className="input-field pl-12"
                                placeholder="Password"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-3 text-gray-400 w-5 h-5 " />
                            <select
                                name="role"
                                className="input-field pl-12 appearance-none bg-white"
                                value={formData.role}
                                onChange={handleChange}
                            >
                                <option value="candidate" >Candidate (I want a job)</option>
                                <option value="recruiter" >Recruiter (I want to hire)</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <button type="submit" className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Sign up
                        </button>
                    </div>
                </form>
                <div className="text-center text-sm text-gray-600">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
                        Login here
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Register;

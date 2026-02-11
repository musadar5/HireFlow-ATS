import { Briefcase } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-200 mt-auto">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="md:flex md:items-center md:justify-between">
                    <div className="flex justify-center md:justify-start">
                        <div className="flex items-center text-blue-600 font-bold text-xl">
                            <Briefcase className="w-6 h-6 mr-2" />
                            JobTrack
                        </div>
                    </div>
                    <div className="mt-8 md:mt-0">
                        <p className="text-center text-base text-gray-400">
                            &copy; {new Date().getFullYear()} JobTrack. All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

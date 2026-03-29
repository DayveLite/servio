'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
    const { user, isAuthenticated, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, loading, router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-500"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
            {/* Navigation */}
            <nav className="bg-gray-900 border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-2xl font-bold text-white">Servio</h1>
                        <button
                            onClick={handleLogout}
                            className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium border border-gray-700 hover:border-gray-600 transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-gray-800 rounded-lg border border-gray-700 p-8 shadow-lg">
                    <h2 className="text-3xl font-bold text-white mb-4">Welcome, {user?.fullName}!</h2>
                    <p className="text-gray-400 mb-8">You have successfully logged into Servio.</p>

                    {/* User Info Card */}
                    <div className="bg-gray-700 rounded-lg p-6 mb-8">
                        <h3 className="text-xl font-semibold text-white mb-4">Your Profile</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-300">Email:</span>
                                <span className="text-white font-semibold">{user?.email}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-300">Full Name:</span>
                                <span className="text-white font-semibold">{user?.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-300">Status:</span>
                                <span className="text-green-400 font-semibold">Email Verified ✓</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-300">Role:</span>
                                <span className="text-blue-400 font-semibold capitalize">{user?.role}</span>
                            </div>
                        </div>
                    </div>

                    {/* Next Steps */}
                    <div className="bg-blue-900 bg-opacity-20 border border-blue-700 rounded-lg p-6">
                        <h3 className="text-xl font-semibold text-white mb-4">Next Steps</h3>
                        <ul className="space-y-2 text-gray-300">
                            <li className="flex items-start">
                                <span className="text-blue-400 mr-3 mt-1">→</span>
                                <span>Complete your professional profile</span>
                            </li>
                            <li className="flex items-start">
                                <span className="text-blue-400 mr-3 mt-1">→</span>
                                <span>Browse available professionals and services</span>
                            </li>
                            <li className="flex items-start">
                                <span className="text-blue-400 mr-3 mt-1">→</span>
                                <span>Book your first session</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

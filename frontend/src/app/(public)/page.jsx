'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
    const { isAuthenticated, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, loading, router]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
            <nav className="bg-gray-900 border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-2xl font-bold text-white">Servio</h1>
                        <div className="flex gap-4">
                            <Link
                                href="/login"
                                className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/register"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
                            >
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center mb-16">
                    <h2 className="text-5xl sm:text-6xl font-bold text-white mb-6">
                        Connect with Expert Professionals
                    </h2>
                    <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
                        Book virtual service sessions with verified professionals. Real-time video, chat, and secure payments all in one platform.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Link
                            href="/register"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition inline-block"
                        >
                            Create Account
                        </Link>
                        <Link
                            href="/login"
                            className="border border-gray-600 hover:border-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition inline-block"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>

                {/* Features */}
                <div className="grid md:grid-cols-3 gap-8 mt-20">
                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
                        <div className="text-3xl mb-4">🎥</div>
                        <h3 className="text-xl font-bold text-white mb-2">Video Sessions</h3>
                        <p className="text-gray-400">
                            Secure, real-time video calls with professional-grade quality
                        </p>
                    </div>

                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
                        <div className="text-3xl mb-4">💬</div>
                        <h3 className="text-xl font-bold text-white mb-2">Instant Chat</h3>
                        <p className="text-gray-400">
                            Real-time messaging to communicate before, during, and after sessions
                        </p>
                    </div>

                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
                        <div className="text-3xl mb-4">✓</div>
                        <h3 className="text-xl font-bold text-white mb-2">Verified Professionals</h3>
                        <p className="text-gray-400">
                            All professionals are verified and reviewed by our community
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

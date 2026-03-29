'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AuthLayout({ children }) {
    const { isAuthenticated, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, loading, router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="flex h-screen">
                {/* Left side - Image/Branding */}
                <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-blue-900 flex-col justify-center items-center p-12">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold text-white mb-4">Servio</h1>
                        <p className="text-xl text-blue-100 mb-8">
                            Connect with expert professionals for virtual services
                        </p>
                        <div className="space-y-4 text-blue-100">
                            <p className="flex items-center">
                                <span className="text-2xl mr-3">✓</span>
                                Expert professionals verified
                            </p>
                            <p className="flex items-center">
                                <span className="text-2xl mr-3">✓</span>
                                Secure video sessions
                            </p>
                            <p className="flex items-center">
                                <span className="text-2xl mr-3">✓</span>
                                Real-time chat & messaging
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right side - Form */}
                <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 py-12 sm:py-0">
                    <div className="mx-auto w-full max-w-md">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}

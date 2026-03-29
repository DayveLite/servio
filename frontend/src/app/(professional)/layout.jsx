'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProfessionalLayout({ children }) {
    const { isAuthenticated, loading, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            router.push('/login');
        }

        if (!loading && isAuthenticated && user?.role !== 'PROFESSIONAL') {
            router.push('/dashboard');
        }
    }, [isAuthenticated, loading, user, router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-500"></div>
            </div>
        );
    }

    if (!isAuthenticated || user?.role !== 'PROFESSIONAL') {
        return null;
    }

    return <>{children}</>;
}

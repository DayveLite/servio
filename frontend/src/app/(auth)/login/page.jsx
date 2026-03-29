'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { FormInput } from '@/components/auth/FormInput';
import { formatError } from '@/lib/utils';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setApiError('');
        setErrors({});

        try {
            await login(formData);
            router.push('/dashboard');
        } catch (error) {
            const errorMessages = formatError(error);
            if (error.response?.data?.error?.code === 'EMAIL_NOT_VERIFIED') {
                setApiError(errorMessages.general);
                // Optionally redirect to verification page
                setTimeout(() => {
                    router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`);
                }, 2000);
            } else {
                setErrors(errorMessages);
                setApiError(errorMessages.general || 'Login failed. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
                <p className="text-gray-400">Sign in to your Servio account</p>
            </div>

            {apiError && (
                <div className="mb-6 p-4 bg-red-900 bg-opacity-20 border border-red-500 rounded-lg">
                    <p className="text-red-400 text-sm">{apiError}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <FormInput
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                    disabled={isLoading}
                />

                <FormInput
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    disabled={isLoading}
                    showPasswordToggle
                />

                <div className="flex justify-end">
                    <Link href="/forgot-password" className="text-sm text-blue-400 hover:text-blue-300">
                        Forgot password?
                    </Link>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
                >
                    {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
            </form>

            <p className="mt-6 text-center text-gray-400">
                Don't have an account?{' '}
                <Link href="/register" className="text-blue-400 hover:text-blue-300">
                    Create one
                </Link>
            </p>
        </div>
    );
}

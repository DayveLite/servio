'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { FormInput } from '@/components/auth/FormInput';
import { formatError } from '@/lib/utils';

export default function VerifyEmailPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { verifyEmail, resendVerification } = useAuth();

    const email = searchParams.get('email') || '';
    const [code, setCode] = useState('');
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');
    const [resendLoading, setResendLoading] = useState(false);
    const [resendSuccess, setResendSuccess] = useState('');
    const [timeLeft, setTimeLeft] = useState(0);

    // Countdown timer for resend button
    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft]);

    const handleCodeChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
        setCode(value);
        if (errors.code) {
            setErrors((prev) => ({ ...prev, code: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setApiError('');
        setErrors({});

        try {
            await verifyEmail({ email, code });
            router.push('/dashboard');
        } catch (error) {
            const errorMessages = formatError(error);
            if (error.response?.data?.error?.code === 'CODE_EXPIRED') {
                setApiError('Code expired. Please request a new one.');
            } else if (error.response?.data?.error?.code === 'INVALID_CODE') {
                setErrors({ code: 'Invalid verification code' });
                setApiError('Please check your code and try again');
            } else {
                setErrors(errorMessages);
                setApiError(errorMessages.general || 'Verification failed. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendCode = async () => {
        setResendLoading(true);
        setResendSuccess('');
        setApiError('');

        try {
            await resendVerification(email);
            setResendSuccess('Verification code sent to your email');
            setTimeLeft(60); // 60 second cooldown
        } catch (error) {
            const errorMessages = formatError(error);
            setApiError(errorMessages.general || 'Failed to resend code');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div>
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Verify Your Email</h2>
                <p className="text-gray-400">
                    We've sent a verification code to <br />
                    <span className="font-semibold text-gray-300">{email}</span>
                </p>
            </div>

            {apiError && (
                <div className="mb-6 p-4 bg-red-900 bg-opacity-20 border border-red-500 rounded-lg">
                    <p className="text-red-400 text-sm">{apiError}</p>
                </div>
            )}

            {resendSuccess && (
                <div className="mb-6 p-4 bg-green-900 bg-opacity-20 border border-green-500 rounded-lg">
                    <p className="text-green-400 text-sm">{resendSuccess}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <FormInput
                    label="Verification Code"
                    name="code"
                    type="text"
                    placeholder="000000"
                    value={code}
                    onChange={handleCodeChange}
                    error={errors.code}
                    disabled={isLoading}
                />

                <p className="text-center text-sm text-gray-400">
                    Enter the 6-digit code sent to your email
                </p>

                <button
                    type="submit"
                    disabled={isLoading || code.length !== 6}
                    className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
                >
                    {isLoading ? 'Verifying...' : 'Verify Email'}
                </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-700">
                <p className="text-center text-sm text-gray-400 mb-4">Didn't receive the code?</p>
                <button
                    onClick={handleResendCode}
                    disabled={resendLoading || timeLeft > 0}
                    className="w-full text-blue-400 hover:text-blue-300 disabled:text-gray-500 disabled:cursor-not-allowed font-semibold py-2 px-4 transition duration-200"
                >
                    {resendLoading
                        ? 'Resending...'
                        : timeLeft > 0
                            ? `Resend code in ${timeLeft}s`
                            : 'Resend verification code'}
                </button>
            </div>
        </div>
    );
}

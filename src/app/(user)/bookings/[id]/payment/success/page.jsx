'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import PaymentStatus from '@/components/payment/PaymentStatus';

/**
 * Payment Success Page
 * Confirmation page after successful payment
 */
export default function PaymentSuccessPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const reference = searchParams.get('ref');

    const [payment, setPayment] = useState(null);
    const [isVerifying, setIsVerifying] = useState(true);

    useEffect(() => {
        const verifyPayment = async () => {
            if (!reference) {
                setIsVerifying(false);
                return;
            }

            try {
                // Verify payment with backend
                // This would call GET /api/v1/payments/verify/:reference
                setIsVerifying(false);
            } catch (err) {
                console.error('Payment verification failed:', err);
                setIsVerifying(false);
            }
        };

        verifyPayment();
    }, [reference]);

    if (isVerifying) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin mb-4">💫</div>
                    <p className="text-gray-600 font-semibold">Verifying your payment...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Success Message */}
                <div className="bg-white rounded-lg shadow p-8 mb-6 text-center border-t-4 border-green-500">
                    <div className="text-6xl mb-4">✓</div>
                    <h1 className="text-3xl font-bold text-green-600 mb-2">Payment Successful!</h1>
                    <p className="text-gray-600 mb-4">Your payment has been processed and your booking is confirmed.</p>
                    <p className="text-sm text-gray-500">Reference: {reference}</p>
                </div>

                {/* What's Next */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                    <h2 className="text-lg font-semibold text-blue-900 mb-3">What's Next?</h2>
                    <ul className="space-y-2 text-blue-800">
                        <li className="flex items-start gap-3">
                            <span className="text-lg">1️⃣</span>
                            <span>You'll receive a confirmation email with booking details</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="text-lg">2️⃣</span>
                            <span>The professional will receive a notification and confirm timings</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="text-lg">3️⃣</span>
                            <span>Track your booking progress in your dashboard</span>
                        </li>
                    </ul>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                    <button
                        onClick={() => router.push('/transactions')}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                        View My Transactions
                    </button>

                    <button
                        onClick={() => router.push('/bookings')}
                        className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                        Back to Bookings
                    </button>
                </div>
            </div>
        </div>
    );
}

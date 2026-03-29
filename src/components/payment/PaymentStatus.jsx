'use client';

import { useEffect, useState } from 'react';
import { usePaymentStore } from '@/store/paymentStore';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Payment Status Component
 * Displays payment status and details
 */
export default function PaymentStatus({ paymentId, onStatusChange }) {
    const { getPaymentById, currentPayment, isLoading } = usePaymentStore();
    const [status, setStatus] = useState(null);

    useEffect(() => {
        if (!paymentId) return;

        const fetchPayment = async () => {
            try {
                const payment = await getPaymentById(paymentId);
                setStatus(payment.status);
                onStatusChange?.(payment);
            } catch (err) {
                console.error('Failed to fetch payment:', err);
            }
        };

        fetchPayment();
        // Poll for updates every 5 seconds
        const interval = setInterval(fetchPayment, 5000);

        return () => clearInterval(interval);
    }, [paymentId, getPaymentById, onStatusChange]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'SUCCESS':
                return 'bg-green-100 text-green-800';
            case 'FAILED':
                return 'bg-red-100 text-red-800';
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'SUCCESS':
                return '✓';
            case 'FAILED':
                return '✗';
            case 'PENDING':
                return '⏳';
            default:
                return '•';
        }
    };

    if (!currentPayment) return null;

    return (
        <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Payment Status</h2>

            {/* Status Badge */}
            <div className={`inline-block px-4 py-2 rounded-full font-semibold mb-4 ${getStatusColor(status)}`}>
                <span className="mr-2">{getStatusIcon(status)}</span>
                {status || 'Unknown'}
            </div>

            {/* Payment Details */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-600 text-sm">Reference</p>
                    <p className="font-semibold text-lg">{currentPayment.reference}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-600 text-sm">Amount</p>
                    <p className="font-semibold text-lg">{formatCurrency(currentPayment.amount)}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-600 text-sm">Commission</p>
                    <p className="font-semibold text-lg">{formatCurrency(currentPayment.commission)}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-600 text-sm">Payment Method</p>
                    <p className="font-semibold text-lg">{currentPayment.paymentMethod || 'Paystack'}</p>
                </div>
            </div>

            {/* Additional Info */}
            {currentPayment.notes && (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                    <p className="text-sm text-blue-800">{currentPayment.notes}</p>
                </div>
            )}

            {/* Timestamp */}
            <div className="text-xs text-gray-500 text-right">
                Processed on {new Date(currentPayment.createdAt).toLocaleString()}
            </div>
        </div>
    );
}

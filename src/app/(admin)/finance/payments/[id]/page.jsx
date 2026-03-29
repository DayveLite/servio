'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { paymentAPI } from '@/lib/payment-api';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Admin Payment Detail Page
 * View detailed information about a specific payment
 */
export default function PaymentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const paymentId = params?.id;

  useEffect(() => {
    if (!paymentId) return;

    const fetchPayment = async () => {
      try {
        setIsLoading(true);
        const response = await paymentAPI.getPaymentById(paymentId);
        setPayment(response);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch payment:', err);
        setError(err.message || 'Failed to load payment');
        if (err.response?.status === 401) {
          router.push('/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayment();
  }, [paymentId, router]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Completed' },
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      failed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Failed' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-2"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Payment Details</h1>
          <div></div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800 font-semibold">Error Loading Payment</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow h-20 animate-pulse" />
            ))}
          </div>
        )}

        {/* Payment Details */}
        {payment && !isLoading && (
          <div className="space-y-6">
            {/* Main Info Card */}
            <div className="bg-white rounded-lg shadow p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-sm text-gray-600 font-semibold mb-1">Reference</h2>
                  <p className="text-2xl font-bold font-mono text-gray-900">{payment.reference}</p>
                </div>

                <div>
                  <h2 className="text-sm text-gray-600 font-semibold mb-1">Amount</h2>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(payment.amount)}</p>
                </div>

                <div>
                  <h2 className="text-sm text-gray-600 font-semibold mb-1">Status</h2>
                  {getStatusBadge(payment.status)}
                </div>

                <div>
                  <h2 className="text-sm text-gray-600 font-semibold mb-1">Payment Method</h2>
                  <p className="text-lg font-semibold text-gray-900">{payment.paymentMethod || 'Card'}</p>
                </div>
              </div>
            </div>

            {/* Booking & User Info */}
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Booking & Customer</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm text-gray-600 font-semibold mb-2">Booking ID</h3>
                  <p className="text-lg text-gray-900 font-mono">{payment.bookingId}</p>
                </div>

                <div>
                  <h3 className="text-sm text-gray-600 font-semibold mb-2">User ID</h3>
                  <p className="text-lg text-gray-900 font-mono">{payment.userId}</p>
                </div>

                <div>
                  <h3 className="text-sm text-gray-600 font-semibold mb-2">User Email</h3>
                  <p className="text-lg text-gray-900">{payment.userEmail || 'N/A'}</p>
                </div>

                <div>
                  <h3 className="text-sm text-gray-600 font-semibold mb-2">Service</h3>
                  <p className="text-lg text-gray-900">{payment.serviceType || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Commission Breakdown */}
            {payment.commission !== undefined && (
              <div className="bg-white rounded-lg shadow p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Commission Breakdown</h2>

                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                    <span className="text-gray-700">Service Amount</span>
                    <span className="font-semibold">{formatCurrency(payment.amount)}</span>
                  </div>

                  <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                    <span className="text-gray-700">Commission ({payment.commissionRate || '20'}%)</span>
                    <span className="font-semibold text-orange-600">
                      -{formatCurrency(payment.commission)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Amount to Professional</span>
                    <span className="text-green-600">
                      {formatCurrency((payment.amount || 0) - (payment.commission || 0))}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Timeline</h2>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-3 h-3 bg-blue-600 rounded-full mt-1.5"></div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Payment Initiated</h3>
                    <p className="text-sm text-gray-600">
                      {payment.createdAt
                        ? new Date(payment.createdAt).toLocaleString('en-NG')
                        : 'N/A'}
                    </p>
                  </div>
                </div>

                {payment.verifiedAt && (
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-3 h-3 bg-green-600 rounded-full mt-1.5"></div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Payment Verified</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(payment.verifiedAt).toLocaleString('en-NG')}
                      </p>
                    </div>
                  </div>
                )}

                {payment.failedAt && (
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-3 h-3 bg-red-600 rounded-full mt-1.5"></div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Payment Failed</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(payment.failedAt).toLocaleString('en-NG')}
                      </p>
                      {payment.failureReason && (
                        <p className="text-sm text-red-600 mt-1">Reason: {payment.failureReason}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Raw Data */}
            <div className="bg-gray-900 rounded-lg shadow p-8 text-gray-100 font-mono text-sm">
              <h2 className="text-xl font-bold text-white mb-4">Raw Data</h2>
              <pre className="whitespace-pre-wrap break-words">{JSON.stringify(payment, null, 2)}</pre>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !payment && !error && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 text-lg">Payment not found</p>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { usePaymentStore } from '@/store/paymentStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatCurrency } from '@/lib/currency.utils';
import PaymentButton from './PaymentButton';

/**
 * Payment Form Component
 * Displays payment summary and breakdown
 */
export default function PaymentForm({ booking, professional, onSuccess }) {
  const { currentPayment } = usePaymentStore();
  const { success, error: showError } = useNotificationStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const amount = booking.amount || 0;
  const commission = Math.round(amount * 0.2); // Default 20% commission
  const professional_earning = amount - commission;

  const handlePaymentSuccess = async (paymentRef) => {
    setIsProcessing(true);
    try {
      success('Payment confirmed! Booking is being confirmed...');
      onSuccess?.(paymentRef);
    } catch (err) {
      showError('Payment verification failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Booking Summary */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">Payment Summary</h2>

        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="flex justify-between mb-3">
            <span className="text-gray-600">Service:</span>
            <span className="font-semibold">{booking.serviceTitle || 'Service'}</span>
          </div>

          <div className="flex justify-between mb-3">
            <span className="text-gray-600">Professional:</span>
            <span className="font-semibold">{professional?.fullName || 'N/A'}</span>
          </div>

          <div className="flex justify-between mb-3">
            <span className="text-gray-600">Date:</span>
            <span className="font-semibold">
              {booking.date ? new Date(booking.date).toLocaleDateString() : 'N/A'}
            </span>
          </div>

          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Booking Amount:</span>
              <span className="font-semibold">{formatCurrency(amount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Breakdown */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Payment Breakdown</h3>

        <div className="bg-blue-50 p-4 rounded-lg space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Amount:</span>
            <span className="font-semibold text-blue-900">{formatCurrency(amount)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">Servio Commission (20%):</span>
            <span className="font-semibold text-blue-900">{formatCurrency(commission)}</span>
          </div>

          <div className="border-t border-blue-200 pt-2 mt-2">
            <div className="flex justify-between">
              <span className="text-gray-700 font-semibold">Professional Earning (80%):</span>
              <span className="font-bold text-lg text-green-600">
                {formatCurrency(professional_earning)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-yellow-800">
          ℹ️ You will be redirected to Paystack to complete payment. The professional will receive
          their earnings 24 hours after the booking is completed.
        </p>
      </div>

      {/* Payment Button */}
      <PaymentButton
        bookingId={booking.id}
        amount={amount}
        onPaymentSuccess={handlePaymentSuccess}
        disabled={isProcessing}
      />
    </div>
  );
}

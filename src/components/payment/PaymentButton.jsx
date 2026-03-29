'use client';

import { useState } from 'react';
import { usePaymentStore } from '@/store/paymentStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Payment Button Component
 * Initiates payment for a booking
 */
export default function PaymentButton({ bookingId, amount, onPaymentSuccess, disabled = false }) {
  const [isLoading, setIsLoading] = useState(false);
  const { initializePayment, clearError } = usePaymentStore();
  const { error } = useNotificationStore();

  const handlePayment = async () => {
    setIsLoading(true);
    clearError();

    try {
      // Initialize payment
      const payment = await initializePayment(bookingId, amount, {
        bookingId,
        timestamp: new Date().toISOString(),
      });

      if (payment && payment.authorizationUrl) {
        // Redirect to Paystack
        window.location.href = payment.authorizationUrl;
      }
    } catch (err) {
      console.error('Payment initialization failed:', err);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={disabled || isLoading}
      className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
    >
      {isLoading ? 'Processing...' : `Pay ${formatCurrency(amount)}`}
    </button>
  );
}

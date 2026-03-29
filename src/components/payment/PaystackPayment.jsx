'use client';

import { useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';

/**
 * Paystack Payment Component
 * Integrates Paystack payment widget
 */
export default function PaystackPayment({
  email,
  amount,
  publicKey,
  reference,
  onSuccess,
  onClose,
}) {
  useEffect(() => {
    // Load Paystack script
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePayment = async () => {
    if (!window.PaystackPop) {
      console.error('Paystack script not loaded');
      return;
    }

    const handler = window.PaystackPop.setup({
      key: publicKey,
      email,
      amount: amount * 100, // Convert to kobo
      ref: reference,
      metadata: {
        custom_fields: [
          {
            display_name: 'Reference',
            variable_name: 'reference',
            value: reference,
          },
        ],
      },
      onClose: () => {
        onClose?.();
      },
      onSuccess: (response) => {
        onSuccess?.(response);
      },
    });

    handler.openIframe();
  };

  return (
    <button
      onClick={handlePayment}
      className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-4 rounded-lg transition-all transform hover:scale-105"
    >
      Pay with Paystack
    </button>
  );
}

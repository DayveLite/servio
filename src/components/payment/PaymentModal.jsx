'use client';

import { useState } from 'react';
import PaymentForm from './PaymentForm';

/**
 * Payment Modal Component
 * Displays payment form in a modal dialog
 */
export default function PaymentModal({ isOpen, booking, professional, onClose, onSuccess }) {
  if (!isOpen) return null;

  const handleSuccess = (paymentRef) => {
    onSuccess?.(paymentRef);
    onClose?.();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">Confirm Payment</h1>
          <button
            onClick={onClose}
            className="hover:bg-blue-800 p-1 rounded"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <PaymentForm booking={booking} professional={professional} onSuccess={handleSuccess} />
        </div>

        {/* Modal Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:text-gray-900 font-semibold"
          >
            Cancel
          </button>
          <p className="text-xs text-gray-500 self-center">Powered by Paystack</p>
        </div>
      </div>
    </div>
  );
}

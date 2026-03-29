'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import PaymentForm from '@/components/payment/PaymentForm';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Booking Payment Page
 * User makes payment for a booking
 */
export default function BookingPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const bookingId = params.id;
  
  const [booking, setBooking] = useState(null);
  const [professional, setProfessional] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        // Fetch booking details from API
        // This would call GET /api/v1/bookings/:id
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to fetch booking:', err);
        setIsLoading(false);
      }
    };

    if (bookingId) {
      fetchBooking();
    }
  }, [bookingId]);

  const handlePaymentSuccess = (paymentRef) => {
    // Redirect to success page
    router.push(`/bookings/${bookingId}/payment/success?ref=${paymentRef}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading booking details...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600 mb-4">Booking not found</p>
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Payment</h1>
          <p className="text-gray-600">Booking with {professional?.fullName}</p>
        </div>

        {/* Payment Form */}
        <PaymentForm
          booking={booking}
          professional={professional}
          onSuccess={handlePaymentSuccess}
        />

        {/* Back Link */}
        <div className="mt-6 text-center">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            ← Back to Booking
          </button>
        </div>
      </div>
    </div>
  );
}

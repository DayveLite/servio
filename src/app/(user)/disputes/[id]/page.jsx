'use client';

import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

/**
 * Dispute Detail Page
 * Shows details of a specific dispute
 */
export default function DisputeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const disputeId = params.id;
  
  const [dispute, setDispute] = useState({
    id: disputeId,
    bookingId: 'booking-123',
    status: 'PENDING',
    raisedDate: new Date().toISOString(),
    description: 'Service was not provided as described',
    resolution: null,
    resolutionNotes: null,
    refundAmount: 5000,
    attachments: [],
  });

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      RESOLVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-700 font-semibold mb-6"
        >
          ← Back to Disputes
        </button>

        {/* Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Dispute #{disputeId?.slice(0, 8)}</h1>
              <p className="text-gray-600">Booking ID: {dispute.bookingId}</p>
            </div>

            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(dispute.status)}`}>
              {dispute.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <p className="text-gray-600 text-sm">Raised Date</p>
              <p className="font-semibold">{new Date(dispute.raisedDate).toLocaleDateString()}</p>
            </div>

            <div>
              <p className="text-gray-600 text-sm">Refund Amount</p>
              <p className="font-semibold text-green-600">₦{dispute.refundAmount?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>

        {/* Dispute Details */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">Dispute Details</h2>

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <p className="text-gray-700">{dispute.description || 'No description provided'}</p>
          </div>

          {/* Attachments */}
          {dispute.attachments && dispute.attachments.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Attachments</h3>
              <div className="space-y-2">
                {dispute.attachments.map((attachment, idx) => (
                  <a
                    key={idx}
                    href={attachment}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-blue-600 hover:text-blue-700 underline text-sm"
                  >
                    📎 Attachment {idx + 1}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Resolution (if available) */}
        {dispute.resolution && (
          <div className="bg-white rounded-lg shadow p-6 mb-6 border-l-4 border-green-500">
            <h2 className="text-2xl font-bold mb-4">Resolution</h2>

            <div className="mb-4">
              <p className="text-gray-600 text-sm mb-1">Decision</p>
              <p className="font-semibold text-lg text-green-600">{dispute.resolution}</p>
            </div>

            {dispute.resolutionNotes && (
              <div>
                <p className="text-gray-600 text-sm mb-1">Notes</p>
                <p className="text-gray-700">{dispute.resolutionNotes}</p>
              </div>
            )}
          </div>
        )}

        {/* Timeline */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Timeline</h2>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-3 h-3 rounded-full bg-blue-600 mt-2 flex-shrink-0"></div>
              <div>
                <p className="font-semibold text-gray-900">Dispute Filed</p>
                <p className="text-gray-600 text-sm">{new Date(dispute.raisedDate).toLocaleString()}</p>
              </div>
            </div>

            {dispute.resolution && (
              <div className="flex gap-4">
                <div className="w-3 h-3 rounded-full bg-green-600 mt-2 flex-shrink-0"></div>
                <div>
                  <p className="font-semibold text-gray-900">Dispute Resolved</p>
                  <p className="text-gray-600 text-sm">{dispute.resolution}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

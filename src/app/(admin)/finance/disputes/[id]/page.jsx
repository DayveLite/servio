'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Admin Dispute Detail Page
 * View and resolve a specific dispute
 */
export default function DisputeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [dispute, setDispute] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isResolving, setIsResolving] = useState(false);
  const [resolution, setResolution] = useState('approved');
  const [adminNotes, setAdminNotes] = useState('');
  const [showResolutionForm, setShowResolutionForm] = useState(false);

  const disputeId = params?.id;

  useEffect(() => {
    if (!disputeId) return;

    // Mock dispute data - in real app, would fetch from API
    const mockDispute = {
      id: disputeId,
      bookingId: 'BOOK-' + Math.random().toString(36).substr(2, 9),
      userId: 'USER-' + Math.random().toString(36).substr(2, 9),
      professionalId: 'PROF-' + Math.random().toString(36).substr(2, 9),
      status: 'pending',
      reason: 'Service was not completed as requested',
      description: 'The professional did not complete the agreed-upon tasks...',
      refundAmount: 15000,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      userEmail: 'user@example.com',
      professionalEmail: 'professional@example.com',
      attachments: ['dispute_image_1.jpg', 'message_screenshot.png'],
      messages: [
        {
          sender: 'user',
          content: 'The service was not completed',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          sender: 'professional',
          content: 'I disagree, the service was completed',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
      ],
    };

    setDispute(mockDispute);
    setIsLoading(false);
  }, [disputeId]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending Review' },
      in_review: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'In Review' },
      resolved: { bg: 'bg-green-100', text: 'text-green-800', label: 'Resolved' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    setIsResolving(true);

    try {
      // Call API to resolve dispute
      // await disputeAPI.resolveDispute(disputeId, { resolution, adminNotes });

      setDispute({ ...dispute, status: 'resolved', resolution, adminNotes });
      setShowResolutionForm(false);

      // Show success message
      alert('Dispute resolved successfully');
    } catch (err) {
      console.error('Failed to resolve dispute:', err);
      setError('Failed to resolve dispute');
    } finally {
      setIsResolving(false);
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Dispute Details</h1>
          <div></div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow h-20 animate-pulse" />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800 font-semibold">Error</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* Dispute Details */}
        {dispute && !isLoading && (
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-lg shadow p-8">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-sm text-gray-600 font-semibold mb-1">Dispute ID</h2>
                  <p className="text-2xl font-bold font-mono text-gray-900">{dispute.id}</p>
                </div>

                <div className="text-right">
                  <h2 className="text-sm text-gray-600 font-semibold mb-2">Status</h2>
                  {getStatusBadge(dispute.status)}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-sm text-gray-600 font-semibold mb-1">Booking ID</h3>
                  <p className="text-lg font-mono text-gray-900">{dispute.bookingId}</p>
                </div>

                <div>
                  <h3 className="text-sm text-gray-600 font-semibold mb-1">Refund Amount</h3>
                  <p className="text-lg font-bold text-green-600">{formatCurrency(dispute.refundAmount)}</p>
                </div>

                <div>
                  <h3 className="text-sm text-gray-600 font-semibold mb-1">Filed</h3>
                  <p className="text-lg text-gray-900">{dispute.createdAt?.toLocaleDateString('en-NG')}</p>
                </div>
              </div>
            </div>

            {/* Parties Involved */}
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Parties Involved</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">👤 Customer</h3>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="text-gray-600">User ID:</span>{' '}
                      <span className="font-mono">{dispute.userId}</span>
                    </p>
                    <p>
                      <span className="text-gray-600">Email:</span> <span>{dispute.userEmail}</span>
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">💼 Professional</h3>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="text-gray-600">Professional ID:</span>{' '}
                      <span className="font-mono">{dispute.professionalId}</span>
                    </p>
                    <p>
                      <span className="text-gray-600">Email:</span> <span>{dispute.professionalEmail}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dispute Reason & Description */}
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Dispute Details</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Reason</h3>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{dispute.reason}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{dispute.description}</p>
                </div>

                {dispute.attachments && dispute.attachments.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Attachments</h3>
                    <ul className="space-y-2">
                      {dispute.attachments.map((attachment, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                          📎 {attachment}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Messages */}
            {dispute.messages && dispute.messages.length > 0 && (
              <div className="bg-white rounded-lg shadow p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Conversation</h2>

                <div className="space-y-4">
                  {dispute.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg ${
                        msg.sender === 'user' ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-gray-900">
                          {msg.sender === 'user' ? '👤 Customer' : '💼 Professional'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {msg.timestamp?.toLocaleString('en-NG')}
                        </span>
                      </div>
                      <p className="text-gray-700">{msg.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resolution Section */}
            {dispute.status === 'pending' && (
              <div className="bg-white rounded-lg shadow p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Resolution</h2>
                  {!showResolutionForm && (
                    <button
                      onClick={() => setShowResolutionForm(true)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-semibold"
                    >
                      Resolve Dispute
                    </button>
                  )}
                </div>

                {showResolutionForm && (
                  <form onSubmit={handleResolve} className="space-y-6">
                    {/* Resolution Type */}
                    <div>
                      <label className="block font-semibold text-gray-900 mb-3">Decision</label>
                      <div className="space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="resolution"
                            value="approved"
                            checked={resolution === 'approved'}
                            onChange={(e) => setResolution(e.target.value)}
                            className="w-4 h-4"
                          />
                          <span className="text-gray-700">Approve Refund (Customer is Right)</span>
                        </label>

                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="resolution"
                            value="partial"
                            checked={resolution === 'partial'}
                            onChange={(e) => setResolution(e.target.value)}
                            className="w-4 h-4"
                          />
                          <span className="text-gray-700">Partial Refund</span>
                        </label>

                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="resolution"
                            value="rejected"
                            checked={resolution === 'rejected'}
                            onChange={(e) => setResolution(e.target.value)}
                            className="w-4 h-4"
                          />
                          <span className="text-gray-700">Reject Dispute (Professional is Right)</span>
                        </label>
                      </div>
                    </div>

                    {/* Admin Notes */}
                    <div>
                      <label className="block font-semibold text-gray-900 mb-2">Admin Notes</label>
                      <textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Explain your decision..."
                        rows="4"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                      <button
                        type="submit"
                        disabled={isResolving}
                        className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
                      >
                        {isResolving ? 'Resolving...' : 'Resolve Dispute'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowResolutionForm(false)}
                        className="flex-1 bg-gray-300 text-gray-900 py-3 rounded-lg hover:bg-gray-400 font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Resolved Display */}
            {dispute.status === 'resolved' && dispute.resolution && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-8">
                <h2 className="text-xl font-bold text-green-900 mb-4">Resolution Details</h2>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-green-900 mb-1">Decision</h3>
                    <p className="text-green-800 capitalize">
                      {dispute.resolution === 'approved' && '✅ Refund Approved'}
                      {dispute.resolution === 'partial' && '⚠️ Partial Refund'}
                      {dispute.resolution === 'rejected' && '❌ Dispute Rejected'}
                    </p>
                  </div>

                  {dispute.adminNotes && (
                    <div>
                      <h3 className="font-semibold text-green-900 mb-1">Admin Notes</h3>
                      <p className="text-green-800">{dispute.adminNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

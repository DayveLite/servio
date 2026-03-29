'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable from '@/components/admin/DataTable';

/**
 * User Disputes Page
 * Shows disputes filed by the user
 */
export default function UserDisputesPage() {
    const router = useRouter();
    const [disputes, setDisputes] = useState([
        // Mock data - would be fetched from API
        {
            id: '1',
            bookingId: 'booking-123',
            status: 'PENDING',
            raisedDate: new Date().toISOString(),
            resolution: null,
            refundAmount: 5000,
        },
    ]);

    const columns = [
        {
            key: 'id',
            label: 'Dispute ID',
            sortable: true,
            render: (val) => val?.slice(0, 8) + '...',
        },
        {
            key: 'bookingId',
            label: 'Booking',
            sortable: true,
            render: (val) => val?.slice(0, 8) + '...',
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (val) => {
                const colors = {
                    PENDING: 'bg-yellow-100 text-yellow-800',
                    RESOLVED: 'bg-green-100 text-green-800',
                    REJECTED: 'bg-red-100 text-red-800',
                };
                return (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[val] || 'bg-gray-100'}`}>
                        {val}
                    </span>
                );
            },
        },
        {
            key: 'refundAmount',
            label: 'Refund Amount',
            sortable: true,
            render: (val) => `₦${val?.toLocaleString() || 0}`,
        },
        {
            key: 'raisedDate',
            label: 'Date',
            sortable: true,
            render: (val) => new Date(val).toLocaleDateString(),
        },
    ];

    const handleRowClick = (dispute) => {
        router.push(`/disputes/${dispute.id}`);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Disputes</h1>
                        <p className="text-gray-600">Manage and track disputes related to your bookings</p>
                    </div>

                    <button
                        onClick={() => router.push('/bookings')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                        File Dispute
                    </button>
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-blue-900 text-sm">
                        <strong>Need help?</strong> If you have issues with a booking, you can file a dispute within 7 days of the booking
                        completion. Our team will review and help resolve the issue.
                    </p>
                </div>

                {/* Disputes Table */}
                <DataTable
                    columns={columns}
                    data={disputes}
                    title={`Active Disputes (${disputes.length})`}
                    onRowClick={handleRowClick}
                />
            </div>
        </div>
    );
}

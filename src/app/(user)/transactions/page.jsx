'use client';

import { useEffect, useState } from 'react';
import { usePaymentStore } from '@/store/paymentStore';
import DataTable from '@/components/admin/DataTable';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Transactions Page
 * Shows user's payment history
 */
export default function TransactionsPage() {
    const { paymentHistory, fetchPaymentHistory, isLoading } = usePaymentStore();
    const [page, setPage] = useState(1);

    useEffect(() => {
        fetchPaymentHistory(page, 20);
    }, [page, fetchPaymentHistory]);

    const columns = [
        {
            key: 'reference',
            label: 'Reference',
            sortable: true,
        },
        {
            key: 'bookingId',
            label: 'Booking',
            sortable: true,
            render: (val) => val?.slice(0, 8) + '...',
        },
        {
            key: 'amount',
            label: 'Amount',
            sortable: true,
            render: (val) => formatCurrency(val),
        },
        {
            key: 'commission',
            label: 'Commission',
            sortable: true,
            render: (val) => formatCurrency(val),
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (val) => {
                const colors = {
                    SUCCESS: 'bg-green-100 text-green-800',
                    FAILED: 'bg-red-100 text-red-800',
                    PENDING: 'bg-yellow-100 text-yellow-800',
                };
                return (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[val] || 'bg-gray-100'}`}>
                        {val}
                    </span>
                );
            },
        },
        {
            key: 'createdAt',
            label: 'Date',
            sortable: true,
            render: (val) => new Date(val).toLocaleDateString(),
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">My Transactions</h1>
                    <p className="text-gray-600">View your payment history and transaction details</p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Total Transactions</p>
                        <p className="text-3xl font-bold text-gray-900">{paymentHistory.length}</p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Successful</p>
                        <p className="text-3xl font-bold text-green-600">
                            {paymentHistory.filter((p) => p.status === 'SUCCESS').length}
                        </p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Failed</p>
                        <p className="text-3xl font-bold text-red-600">
                            {paymentHistory.filter((p) => p.status === 'FAILED').length}
                        </p>
                    </div>
                </div>

                {/* Transactions Table */}
                <DataTable columns={columns} data={paymentHistory} title="Recent Transactions" />
            </div>
        </div>
    );
}

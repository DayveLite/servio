'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as withdrawalAPI from '@/lib/withdrawal-api';
import DataTable from '@/components/admin/DataTable';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Withdrawals Page
 * Shows professional's withdrawal history
 */
export default function WithdrawalsPage() {
    const router = useRouter();
    const [withdrawals, setWithdrawals] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchWithdrawals();
    }, []);

    const fetchWithdrawals = async () => {
        try {
            const response = await withdrawalAPI.getWithdrawalHistory(1, 50);
            setWithdrawals(response.data);
        } catch (err) {
            console.error('Failed to fetch withdrawals:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const columns = [
        {
            key: 'id',
            label: 'Request ID',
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
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (val) => {
                const colors = {
                    PENDING: 'bg-yellow-100 text-yellow-800',
                    PROCESSING: 'bg-blue-100 text-blue-800',
                    SUCCESS: 'bg-green-100 text-green-800',
                    FAILED: 'bg-red-100 text-red-800',
                };
                return (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[val] || 'bg-gray-100'}`}>
                        {val}
                    </span>
                );
            },
        },
        {
            key: 'bankAccount',
            label: 'Bank Account',
            render: (val, row) => `${row.bankAccount?.accountName}`,
        },
        {
            key: 'createdAt',
            label: 'Date',
            sortable: true,
            render: (val) => new Date(val).toLocaleDateString(),
        },
    ];

    const getStats = () => {
        const successful = withdrawals.filter((w) => w.status === 'SUCCESS');
        const pending = withdrawals.filter((w) => w.status === 'PENDING');

        return {
            totalWithdrawn: successful.reduce((sum, w) => sum + w.amount, 0),
            pendingAmount: pending.reduce((sum, w) => sum + w.amount, 0),
        };
    };

    const stats = getStats();

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Withdrawals</h1>
                        <p className="text-gray-600">Track your withdrawal requests and history</p>
                    </div>

                    <button
                        onClick={() => router.push('/wallet/request')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                        Request Withdrawal
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Total Withdrawn</p>
                        <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.totalWithdrawn)}</p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Pending</p>
                        <p className="text-3xl font-bold text-yellow-600">{formatCurrency(stats.pendingAmount)}</p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Total Requests</p>
                        <p className="text-3xl font-bold text-gray-900">{withdrawals.length}</p>
                    </div>
                </div>

                {/* Withdrawals Table */}
                <DataTable columns={columns} data={withdrawals} title="Withdrawal History" />
            </div>
        </div>
    );
}

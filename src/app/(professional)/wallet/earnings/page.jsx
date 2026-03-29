'use client';

import { useEffect, useState } from 'react';
import { useWalletStore } from '@/store/walletStore';
import PaymentChart from '@/components/admin/PaymentChart';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Earnings Page
 * Shows professional's earnings overview and history
 */
export default function EarningsPage() {
    const { earnings, earningsHistory, fetchEarningsSummary, fetchEarningsHistory, isLoading } =
        useWalletStore();
    const [period, setPeriod] = useState('30days');

    useEffect(() => {
        fetchEarningsSummary();
        fetchEarningsHistory(period);
    }, [period, fetchEarningsSummary, fetchEarningsHistory]);

    const chartData = earningsHistory?.map((item) => ({
        label: item.date || item.period,
        value: item.amount || 0,
    })) || [];

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">My Earnings</h1>
                    <p className="text-gray-600">Track your earnings over time</p>
                </div>

                {/* Period Selector */}
                <div className="bg-white rounded-lg shadow p-4 mb-8 flex gap-2">
                    {['7days', '30days', '90days', '1year'].map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${period === p
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {p === '7days' && 'Last 7 Days'}
                            {p === '30days' && 'Last 30 Days'}
                            {p === '90days' && 'Last 90 Days'}
                            {p === '1year' && 'Last Year'}
                        </button>
                    ))}
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Total Earnings</p>
                        <p className="text-2xl font-bold text-green-600">
                            {formatCurrency(earnings?.totalEarnings || 0)}
                        </p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Sessions Completed</p>
                        <p className="text-2xl font-bold text-blue-600">{earnings?.sessionsCompleted || 0}</p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Average Per Session</p>
                        <p className="text-2xl font-bold text-purple-600">
                            {formatCurrency(earnings?.averagePerSession || 0)}
                        </p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <p className="text-gray-600 text-sm font-medium mb-1">Total Commissions Paid</p>
                        <p className="text-2xl font-bold text-orange-600">
                            {formatCurrency(earnings?.totalCommissionPaid || 0)}
                        </p>
                    </div>
                </div>

                {/* Earnings Chart */}
                <div className="mb-8">
                    <PaymentChart data={chartData} />
                </div>

                {/* Additional Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-2">💡 How Earnings Work</h3>
                    <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
                        <li>You earn ₦X for each session completed, minus our commission (20%)</li>
                        <li>Earnings are credited immediately after service completion</li>
                        <li>Earned money is held for 24 hours before becoming withdrawable</li>
                        <li>Withdrawals are processed within 24-48 hours to your bank</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

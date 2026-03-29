'use client';

import { useEffect, useState } from 'react';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Finance Dashboard Component
 * Admin overview of payment system metrics
 */
export default function FinanceDashboard({ data = null }) {
    const [metrics, setMetrics] = useState({
        totalRevenue: 0,
        totalProcessed: 0,
        failedPayments: 0,
        activeWallets: 0,
        pendingBalance: 0,
        availableBalance: 0,
        totalWithdrawn: 0,
        totalDisputes: 0,
        resolvedDisputes: 0,
        pendingDisputes: 0,
        totalBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
    });

    useEffect(() => {
        if (data) {
            setMetrics({
                totalRevenue: data.payments?.totalRevenue || 0,
                totalProcessed: data.payments?.totalAmount || 0,
                failedPayments: data.payments?.failedCount || 0,
                activeWallets: data.wallets?.activeWallets || 0,
                pendingBalance: data.wallets?.totalPending || 0,
                availableBalance: data.wallets?.totalAvailable || 0,
                totalWithdrawn: data.withdrawals?.totalAmount || 0,
                totalDisputes: data.disputes?.total || 0,
                resolvedDisputes: data.disputes?.resolved || 0,
                pendingDisputes: data.disputes?.pending || 0,
                totalBookings: data.bookings?.total || 0,
                completedBookings: data.bookings?.completed || 0,
                cancelledBookings: data.bookings?.cancelled || 0,
            });
        }
    }, [data]);

    const StatCard = ({ title, value, icon, color = 'bg-blue-600' }) => (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
                    <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
                </div>
                <div className={`${color} text-white rounded-lg p-3`}>
                    <span className="text-xl">{icon}</span>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Revenue Section */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Revenue</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard
                        title="Total Commission"
                        value={formatCurrency(metrics.totalRevenue)}
                        icon="💰"
                        color="bg-green-600"
                    />
                    <StatCard
                        title="Total Processed"
                        value={formatCurrency(metrics.totalProcessed)}
                        icon="💳"
                        color="bg-blue-600"
                    />
                    <StatCard
                        title="Failed Payments"
                        value={metrics.failedPayments}
                        icon="❌"
                        color="bg-red-600"
                    />
                </div>
            </div>

            {/* Wallet Section */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Wallet Status</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard
                        title="Pending Balance"
                        value={formatCurrency(metrics.pendingBalance)}
                        icon="⏳"
                        color="bg-yellow-600"
                    />
                    <StatCard
                        title="Available Balance"
                        value={formatCurrency(metrics.availableBalance)}
                        icon="✓"
                        color="bg-green-600"
                    />
                    <StatCard
                        title="Active Wallets"
                        value={metrics.activeWallets}
                        icon="👛"
                        color="bg-purple-600"
                    />
                </div>
            </div>

            {/* Withdrawal Section */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Withdrawals</h2>
                <div className="bg-white rounded-lg shadow p-6">
                    <p className="text-gray-600 text-sm font-medium mb-1">Total Withdrawn</p>
                    <h3 className="text-3xl font-bold text-gray-900">{formatCurrency(metrics.totalWithdrawn)}</h3>
                </div>
            </div>

            {/* Disputes Section */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Disputes</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard
                        title="Total Disputes"
                        value={metrics.totalDisputes}
                        icon="⚖️"
                        color="bg-orange-600"
                    />
                    <StatCard
                        title="Resolved"
                        value={metrics.resolvedDisputes}
                        icon="✓"
                        color="bg-green-600"
                    />
                    <StatCard
                        title="Pending"
                        value={metrics.pendingDisputes}
                        icon="⏳"
                        color="bg-yellow-600"
                    />
                </div>
            </div>

            {/* Bookings Section */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Bookings</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard title="Total Bookings" value={metrics.totalBookings} icon="📅" color="bg-blue-600" />
                    <StatCard
                        title="Completed"
                        value={metrics.completedBookings}
                        icon="✓"
                        color="bg-green-600"
                    />
                    <StatCard
                        title="Cancelled"
                        value={metrics.cancelledBookings}
                        icon="✗"
                        color="bg-red-600"
                    />
                </div>
            </div>
        </div>
    );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import FinanceDashboard from '@/components/admin/FinanceDashboard';
import { financeAPI } from '@/lib/withdrawal-api';

/**
 * Admin Finance Dashboard
 * Overview of system payments, wallets, withdrawals, and disputes
 */
export default function FinancePage() {
  const router = useRouter();
  const [financeData, setFinanceData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFinanceData = async () => {
      try {
        setIsLoading(true);
        const response = await financeAPI.getFinanceOverview();
        setFinanceData(response);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch finance overview:', err);
        setError(err.message || 'Failed to load finance data');
        // Redirect to login if unauthorized
        if (err.response?.status === 401) {
          router.push('/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchFinanceData();
  }, [router]);

  const handleRefresh = async () => {
    try {
      setIsLoading(true);
      const response = await financeAPI.getFinanceOverview();
      setFinanceData(response);
      setError(null);
    } catch (err) {
      console.error('Failed to refresh finance data:', err);
      setError(err.message || 'Failed to refresh data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Finance Dashboard</h1>
            <p className="text-gray-600 mt-1">Monitor system payments and financial health</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition-colors"
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800 font-semibold">Error Loading Finance Data</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
            <button
              onClick={handleRefresh}
              className="mt-3 text-red-700 hover:text-red-900 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && !financeData && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow h-24 animate-pulse" />
            ))}
          </div>
        )}

        {/* Dashboard Content */}
        {financeData && !isLoading && (
          <FinanceDashboard
            data={{
              totalRevenue: financeData.totalRevenue || 0,
              totalPayments: financeData.totalPayments || 0,
              totalWalletBalance: financeData.totalWalletBalance || 0,
              pendingWithdrawals: financeData.pendingWithdrawals || 0,
              pendingDisputes: financeData.pendingDisputes || 0,
              totalDisputes: financeData.totalDisputes || 0,
              activeBookings: financeData.activeBookings || 0,
              completedBookings: financeData.completedBookings || 0,
              paymentStats: financeData.paymentStats || {},
              walletStats: financeData.walletStats || {},
              withdrawalStats: financeData.withdrawalStats || {},
              disputeStats: financeData.disputeStats || {},
            }}
          />
        )}

        {/* Navigation Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <a
            href="/admin/finance/payments"
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <h3 className="font-semibold text-lg text-gray-900 mb-1">All Payments</h3>
            <p className="text-gray-600 text-sm">View and filter all transactions</p>
          </a>

          <a
            href="/admin/finance/disputes"
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <h3 className="font-semibold text-lg text-gray-900 mb-1">Disputes</h3>
            <p className="text-gray-600 text-sm">Manage and resolve customer disputes</p>
          </a>

          <a
            href="/admin/finance/reports"
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <h3 className="font-semibold text-lg text-gray-900 mb-1">Reports</h3>
            <p className="text-gray-600 text-sm">Generate financial and commission reports</p>
          </a>
        </div>
      </div>
    </div>
  );
}

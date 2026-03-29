'use client';

import { useEffect } from 'react';
import { useWalletStore } from '@/store/walletStore';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Wallet Summary Component
 * Displays wallet balance and status
 */
export default function WalletSummary() {
    const { wallet, fetchWalletSummary, isLoading, error } = useWalletStore();

    useEffect(() => {
        fetchWalletSummary();
    }, [fetchWalletSummary]);

    if (isLoading) {
        return (
            <div className="bg-white rounded-lg shadow p-6 animate-pulse">
                <div className="h-24 bg-gray-200 rounded"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800">{error}</p>
            </div>
        );
    }

    if (!wallet) {
        return (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center text-gray-500">
                No wallet data available
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Balance */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-lg shadow-lg p-6">
                <p className="text-gray-200 text-sm mb-1">Total Balance</p>
                <h3 className="text-3xl font-bold">{formatCurrency(wallet.totalBalance, { symbol: true })}</h3>
                <p className="text-gray-300 text-xs mt-2">All funds in wallet</p>
            </div>

            {/* Pending Balance */}
            <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-lg shadow-lg p-6">
                <p className="text-gray-100 text-sm mb-1">Pending Balance</p>
                <h3 className="text-3xl font-bold">{formatCurrency(wallet.pendingBalance, { symbol: true })}</h3>
                <p className="text-gray-100 text-xs mt-2">Waiting for 24h release</p>
            </div>

            {/* Available Balance */}
            <div className="bg-gradient-to-br from-green-600 to-green-700 text-white rounded-lg shadow-lg p-6">
                <p className="text-gray-100 text-sm mb-1">Available Balance</p>
                <h3 className="text-3xl font-bold">{formatCurrency(wallet.availableBalance, { symbol: true })}</h3>
                <p className="text-gray-100 text-xs mt-2">Ready to withdraw</p>
            </div>
        </div>
    );
}

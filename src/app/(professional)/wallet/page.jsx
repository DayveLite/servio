'use client';

import { useEffect } from 'react';
import WalletSummary from '@/components/wallet/WalletSummary';
import TransactionList from '@/components/wallet/TransactionList';
import { useRouter } from 'next/navigation';

/**
 * Professional Wallet Page
 * Shows wallet summary and recent transactions
 */
export default function WalletPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Wallet</h1>
            <p className="text-gray-600">View your earnings and wallet balance</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push('/wallet/request')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Request Withdrawal
            </button>

            <button
              onClick={() => router.push('/wallet/bank-details')}
              className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Bank Details
            </button>
          </div>
        </div>

        {/* Wallet Summary */}
        <WalletSummary />

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-8">
          <h3 className="font-semibold text-blue-900 mb-2">How it Works</h3>
          <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
            <li>Earnings are credited to pending balance immediately after booking completion</li>
            <li>Pending balance moves to available balance after 24 hours</li>
            <li>You can withdraw available balance to your bank account anytime</li>
            <li>Minimum withdrawal amount is ₦10,000</li>
          </ul>
        </div>

        {/* Recent Transactions */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Recent Transactions</h2>
          <TransactionList limit={10} />
        </div>
      </div>
    </div>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import WithdrawalForm from '@/components/wallet/WithdrawalForm';
import WalletSummary from '@/components/wallet/WalletSummary';

/**
 * Withdrawal Request Page
 * Professional requests withdrawal from wallet
 */
export default function WithdrawalRequestPage() {
  const router = useRouter();

  const handleSuccess = () => {
    router.push('/wallet/withdrawals');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Form */}
        <div className="lg:col-span-1">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-700 font-semibold mb-6"
          >
            ← Back
          </button>

          <WithdrawalForm minAmount={10000} onSuccess={handleSuccess} />
        </div>

        {/* Right Column - Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Wallet Summary */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Your Wallet</h2>
            <WalletSummary />
          </div>

          {/* Info Boxes */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
              <h3 className="font-semibold text-gray-900 mb-2">✓ Quick Processing</h3>
              <p className="text-gray-600 text-sm">
                Most withdrawals are processed within 24-48 hours to your bank account
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
              <h3 className="font-semibold text-gray-900 mb-2">🏦 Bank Charges</h3>
              <p className="text-gray-600 text-sm">
                Bank charges may apply depending on your bank and account type
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
              <h3 className="font-semibold text-gray-900 mb-2">⚠️ Minimum Amount</h3>
              <p className="text-gray-600 text-sm">
                You can only withdraw from your available balance. Pending balance becomes available after 24 hours.
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
              <h3 className="font-semibold text-gray-900 mb-2">📱 Bank Details</h3>
              <p className="text-gray-600 text-sm">
                Make sure your bank details are up to date before requesting withdrawal. You can manage them in the Bank Details section.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

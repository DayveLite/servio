'use client';

import { useState, useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import * as withdrawalAPI from '@/lib/withdrawal-api';
import { formatCurrency, formatForAPI } from '@/lib/currency.utils';

/**
 * Withdrawal Form Component
 * Form to request withdrawal from wallet
 */
export default function WithdrawalForm({ onSuccess, minAmount = 10000 }) {
  const [amount, setAmount] = useState('');
  const [bankAccountId, setBankAccountId] = useState('');
  const [bankAccounts, setBankAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { success, error: showError } = useNotificationStore();

  useEffect(() => {
    const fetchBankAccounts = async () => {
      try {
        const accounts = await withdrawalAPI.getBankAccounts();
        setBankAccounts(accounts);
      } catch (err) {
        showError('Failed to load bank accounts');
      }
    };

    fetchBankAccounts();
  }, [showError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const numAmount = parseFloat(amount);

      if (!numAmount || numAmount < minAmount) {
        showError(`Minimum withdrawal amount is ${formatCurrency(minAmount)}`);
        setIsLoading(false);
        return;
      }

      if (!bankAccountId) {
        showError('Please select a bank account');
        setIsLoading(false);
        return;
      }

      const result = await withdrawalAPI.requestWithdrawal(numAmount, bankAccountId);
      success('Withdrawal request submitted successfully!');
      setAmount('');
      setBankAccountId('');
      onSuccess?.(result);
    } catch (err) {
      showError(err.message || 'Failed to request withdrawal');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-md">
      <h2 className="text-2xl font-bold mb-6">Request Withdrawal</h2>

      {/* Amount Input */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2">Amount ({formatCurrency(0).replace('0.00', '').trim()})</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          min={minAmount}
          step="1000"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-xs text-gray-500 mt-1">
          Minimum: {formatCurrency(minAmount)}
        </p>
      </div>

      {/* Bank Account Selection */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2">Bank Account</label>
        <select
          value={bankAccountId}
          onChange={(e) => setBankAccountId(e.target.value)}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select bank account</option>
          {bankAccounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.accountName} - {account.accountNumber}
            </option>
          ))}
        </select>

        {bankAccounts.length === 0 && (
          <p className="text-xs text-yellow-600 mt-2">
            No bank accounts found. <a href="/wallet/bank-details" className="underline">Add one now</a>
          </p>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-6 text-sm text-blue-800">
        <p className="font-semibold mb-1">Processing Information:</p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>Withdrawals are processed within 24-48 hours</li>
          <li>Bank charges may apply depending on your bank</li>
          <li>Minimum withdrawal amount is {formatCurrency(minAmount)}</li>
        </ul>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
      >
        {isLoading ? 'Processing...' : 'Request Withdrawal'}
      </button>
    </form>
  );
}

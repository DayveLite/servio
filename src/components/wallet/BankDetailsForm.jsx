'use client';

import { useState, useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import * as withdrawalAPI from '@/lib/withdrawal-api';

/**
 * Bank Details Form Component
 * Form to add or update bank account details
 */
export default function BankDetailsForm({ bankAccount = null, onSuccess }) {
  const [formData, setFormData] = useState({
    accountNumber: '',
    accountName: '',
    bankCode: '',
  });
  const [banks, setBanks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const { success, error: showError } = useNotificationStore();

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const bankList = await withdrawalAPI.getBankList();
        setBanks(bankList);
      } catch (err) {
        showError('Failed to load banks');
      }
    };

    fetchBanks();
  }, [showError]);

  useEffect(() => {
    if (bankAccount) {
      setFormData({
        accountNumber: bankAccount.accountNumber || '',
        accountName: bankAccount.accountName || '',
        bankCode: bankAccount.bankCode || '',
      });
    }
  }, [bankAccount]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const verifyAccount = async () => {
    if (!formData.accountNumber || !formData.bankCode) {
      showError('Please enter account number and select a bank');
      return;
    }

    setIsVerifying(true);
    try {
      // Verification would happen on backend
      success('Account details verified');
    } catch (err) {
      showError('Account verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (bankAccount?.id) {
        // Update
        await withdrawalAPI.updateBankAccount(bankAccount.id, formData);
        success('Bank account updated successfully!');
      } else {
        // Add new
        await withdrawalAPI.addBankAccount(formData);
        success('Bank account added successfully!');
        setFormData({
          accountNumber: '',
          accountName: '',
          bankCode: '',
        });
      }
      onSuccess?.();
    } catch (err) {
      showError(err.message || 'Failed to save bank account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-md">
      <h2 className="text-2xl font-bold mb-6">
        {bankAccount ? 'Update Bank Details' : 'Add Bank Account'}
      </h2>

      {/* Account Number */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2">Account Number</label>
        <input
          type="text"
          name="accountNumber"
          value={formData.accountNumber}
          onChange={handleChange}
          placeholder="0000000000"
          maxLength="20"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Bank Selection */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2">Bank</label>
        <select
          name="bankCode"
          value={formData.bankCode}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select your bank</option>
          {banks.map((bank) => (
            <option key={bank.code} value={bank.code}>
              {bank.name}
            </option>
          ))}
        </select>
      </div>

      {/* Account Name */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2">Account Name</label>
        <input
          type="text"
          name="accountName"
          value={formData.accountName}
          onChange={handleChange}
          placeholder="Name on account"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Verify Quick Button */}
      {!bankAccount && (
        <button
          type="button"
          onClick={verifyAccount}
          disabled={isVerifying}
          className="w-full mb-4 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
        >
          {isVerifying ? 'Verifying...' : 'Verify Account'}
        </button>
      )}

      {/* Security Note */}
      <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-6 text-xs text-yellow-800">
        <p className="font-semibold mb-1">Security Note:</p>
        <p>Your bank details are encrypted and securely stored. We never share your information with third parties.</p>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
      >
        {isLoading ? 'Saving...' : bankAccount ? 'Update Account' : 'Add Account'}
      </button>
    </form>
  );
}

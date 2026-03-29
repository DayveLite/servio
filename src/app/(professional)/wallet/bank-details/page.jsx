'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BankDetailsForm from '@/components/wallet/BankDetailsForm';
import * as withdrawalAPI from '@/lib/withdrawal-api';

/**
 * Bank Details Page
 * Manage bank accounts for withdrawals
 */
export default function BankDetailsPage() {
  const router = useRouter();
  const [bankAccounts, setBankAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchBankAccounts();
  }, []);

  const fetchBankAccounts = async () => {
    try {
      const accounts = await withdrawalAPI.getBankAccounts();
      setBankAccounts(accounts);
    } catch (err) {
      console.error('Failed to fetch bank accounts:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (accountId) => {
    if (!confirm('Are you sure you want to delete this account?')) return;

    try {
      await withdrawalAPI.deleteBankAccount(accountId);
      fetchBankAccounts();
    } catch (err) {
      console.error('Failed to delete account:', err);
    }
  };

  const handleSuccess = () => {
    fetchBankAccounts();
    setShowForm(false);
    setSelectedAccount(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Form or List */}
        <div className="lg:col-span-1">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-700 font-semibold mb-6"
          >
            ← Back
          </button>

          {showForm || selectedAccount ? (
            <div>
              <button
                onClick={() => {
                  setShowForm(false);
                  setSelectedAccount(null);
                }}
                className="text-blue-600 hover:text-blue-700 font-semibold mb-6"
              >
                ← Back to Accounts
              </button>
              <BankDetailsForm
                bankAccount={selectedAccount}
                onSuccess={handleSuccess}
              />
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Bank Accounts</h2>

              {bankAccounts.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No bank accounts yet</p>
                  <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Add First Account
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {bankAccounts.map((account) => (
                    <div key={account.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">{account.accountName}</p>
                          <p className="text-sm text-gray-600">{account.accountNumber}</p>
                        </div>
                        {account.isDefault && (
                          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">
                            Default
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => setSelectedAccount(account)}
                          className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(account.id)}
                          className="text-red-600 hover:text-red-700 font-semibold text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => setShowForm(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors mt-4"
                  >
                    + Add Account
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column - Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Bank Account Information</h2>

            <div className="space-y-4 text-gray-700">
              <div>
                <h3 className="font-semibold mb-2">Supported Banks</h3>
                <p className="text-sm text-gray-600">We support all Nigerian banks. Your bank account must be in your name.</p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Security</h3>
                <p className="text-sm text-gray-600">
                  Your bank details are encrypted and securely stored. We never share your information with third parties.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Account Verification</h3>
                <p className="text-sm text-gray-600">
                  When you add an account, we verify it with the bank to ensure it belongs to you. This usually takes a few seconds.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Default Account</h3>
                <p className="text-sm text-gray-600">
                  Your default account is used for withdrawal requests unless you select a different one.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-900 text-sm">
              <strong>Tip:</strong> Keep at least one bank account verified to easily request withdrawals anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

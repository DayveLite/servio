'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable from '@/components/admin/DataTable';
import { paymentAPI } from '@/lib/payment-api';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Admin Payments Management Page
 * View all payments with filtering and detailed information
 */
export default function AdminPaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setIsLoading(true);
        const response = await paymentAPI.getAllPayments();
        setPayments(response || []);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch payments:', err);
        setError(err.message || 'Failed to load payments');
        if (err.response?.status === 401) {
          router.push('/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, [router]);

  // Apply filters
  useEffect(() => {
    let filtered = [...payments];

    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.bookingId?.toString().includes(searchTerm) ||
          p.userId?.includes(searchTerm)
      );
    }

    setFilteredPayments(filtered);
  }, [payments, statusFilter, searchTerm]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Completed' },
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      failed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Failed' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const columns = [
    {
      key: 'reference',
      label: 'Reference',
      render: (value) => <span className="font-mono text-sm">{value}</span>,
    },
    {
      key: 'bookingId',
      label: 'Booking ID',
      render: (value) => <span className="text-sm">{value}</span>,
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (value) => <span className="font-semibold">{formatCurrency(value)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => getStatusBadge(value),
    },
    {
      key: 'paymentMethod',
      label: 'Method',
      render: (value) => (
        <span className="text-sm px-2 py-1 bg-blue-100 text-blue-800 rounded">{value || 'Card'}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (value) =>
        value
          ? new Date(value).toLocaleDateString('en-NG', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'N/A',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Payments</h1>
          <p className="text-gray-600">View and manage all system payments</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Reference, Booking ID, User ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Total */}
            <div className="flex items-end">
              <div>
                <p className="text-sm text-gray-700 mb-2">Showing {filteredPayments.length} payments</p>
                <p className="text-lg font-bold text-green-600">
                  {formatCurrency(filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800 font-semibold">Error Loading Payments</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow h-12 animate-pulse" />
            ))}
          </div>
        )}

        {/* Data Table */}
        {!isLoading && filteredPayments.length > 0 && (
          <DataTable
            columns={columns}
            data={filteredPayments}
            onRowClick={(payment) => {
              router.push(`/admin/finance/payments/${payment.id}`);
            }}
          />
        )}

        {/* Empty State */}
        {!isLoading && filteredPayments.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 text-lg">No payments found</p>
            <p className="text-gray-500 text-sm mt-1">Try adjusting your filters</p>
          </div>
        )}

        {/* Summary Cards */}
        {!isLoading && payments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Total Payments</p>
              <p className="text-2xl font-bold text-blue-600">{payments.length}</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Completed</p>
              <p className="text-2xl font-bold text-green-600">
                {payments.filter((p) => p.status === 'completed').length}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Total Revenue</p>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(
                  payments
                    .filter((p) => p.status === 'completed')
                    .reduce((sum, p) => sum + (p.amount || 0), 0)
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

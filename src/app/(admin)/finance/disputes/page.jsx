'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable from '@/components/admin/DataTable';
import { withdrawalAPI } from '@/lib/withdrawal-api';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Admin Disputes Management Page
 * View and resolve customer disputes
 */
export default function AdminDisputesPage() {
  const router = useRouter();
  const [disputes, setDisputes] = useState([]);
  const [filteredDisputes, setFilteredDisputes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchDisputes = async () => {
      try {
        setIsLoading(true);
        // This would typically come from a disputes API endpoint
        // For now, we'll use withdrawal API as a placeholder
        const response = await withdrawalAPI.getAllWithdrawals();
        // Filter to disputes if available in response
        const disputesData = response.disputes || [];
        setDisputes(disputesData);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch disputes:', err);
        setError(err.message || 'Failed to load disputes');
        if (err.response?.status === 401) {
          router.push('/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDisputes();
  }, [router]);

  // Apply filters
  useEffect(() => {
    let filtered = [...disputes];

    if (statusFilter !== 'all') {
      filtered = filtered.filter((d) => d.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (d) =>
          d.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.bookingId?.toString().includes(searchTerm) ||
          d.userId?.includes(searchTerm)
      );
    }

    setFilteredDisputes(filtered);
  }, [disputes, statusFilter, searchTerm]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
      in_review: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'In Review' },
      resolved: { bg: 'bg-green-100', text: 'text-green-800', label: 'Resolved' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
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
      key: 'id',
      label: 'Dispute ID',
      render: (value) => <span className="font-mono text-sm">{value}</span>,
    },
    {
      key: 'bookingId',
      label: 'Booking',
      render: (value) => <span className="text-sm font-semibold">{value}</span>,
    },
    {
      key: 'refundAmount',
      label: 'Refund Amount',
      render: (value) => <span className="font-semibold text-green-600">{formatCurrency(value)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => getStatusBadge(value),
    },
    {
      key: 'reason',
      label: 'Reason',
      render: (value) => (
        <span className="text-sm text-gray-700 truncate max-w-xs">{value || 'N/A'}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Filed Date',
      render: (value) =>
        value
          ? new Date(value).toLocaleDateString('en-NG', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })
          : 'N/A',
    },
  ];

  const handleResolveDispute = async (disputeId, resolution) => {
    try {
      // Call API to resolve dispute
      // await disputeAPI.resolveDispute(disputeId, resolution);
      console.log('Resolving dispute:', disputeId, resolution);
      // Refresh disputes
      const updated = disputes.map((d) =>
        d.id === disputeId ? { ...d, status: 'resolved', resolution } : d
      );
      setDisputes(updated);
    } catch (err) {
      console.error('Failed to resolve dispute:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Disputes & Refunds</h1>
          <p className="text-gray-600">Manage customer disputes and refund requests</p>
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
                <option value="pending">Pending</option>
                <option value="in_review">In Review</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Dispute ID, Booking ID, User ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Summary */}
            <div className="flex items-end">
              <div>
                <p className="text-sm text-gray-700 mb-2">Showing {filteredDisputes.length} disputes</p>
                <p className="text-lg font-bold text-orange-600">
                  {formatCurrency(filteredDisputes.reduce((sum, d) => sum + (d.refundAmount || 0), 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800 font-semibold">Error Loading Disputes</p>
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
        {!isLoading && filteredDisputes.length > 0 && (
          <DataTable
            columns={columns}
            data={filteredDisputes}
            onRowClick={(dispute) => {
              router.push(`/admin/finance/disputes/${dispute.id}`);
            }}
          />
        )}

        {/* Empty State */}
        {!isLoading && filteredDisputes.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 text-lg">No disputes found</p>
            <p className="text-gray-500 text-sm mt-1">All disputes have been resolved!</p>
          </div>
        )}

        {/* Summary Statistics */}
        {!isLoading && disputes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Total Disputes</p>
              <p className="text-2xl font-bold text-gray-900">{disputes.length}</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {disputes.filter((d) => d.status === 'pending').length}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Resolved</p>
              <p className="text-2xl font-bold text-green-600">
                {disputes.filter((d) => d.status === 'resolved').length}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium mb-2">Total Refunds</p>
              <p className="text-2xl font-bold text-orange-600">
                {formatCurrency(
                  disputes
                    .filter((d) => d.status === 'resolved')
                    .reduce((sum, d) => sum + (d.refundAmount || 0), 0)
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

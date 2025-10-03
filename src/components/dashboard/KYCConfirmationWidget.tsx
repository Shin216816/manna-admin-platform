import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ArrowRightIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

interface KYCStats {
  total_pending: number;
  in_review: number;
  needs_info: number;
  verified: number;
  approved_today: number;
  rejected_today: number;
}

const KYCConfirmationWidget: React.FC = () => {
  const [stats, setStats] = useState<KYCStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKYCStats();
  }, []);

  const fetchKYCStats = async () => {
    try {
      const response = await fetch('/api/v1/admin/kyc-new/confirmation-queue?page=1&limit=1', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        // Calculate stats from the confirmation queue data
        const churches = data.data.churches || [];
        const stats: KYCStats = {
          total_pending: data.data.pagination.total || 0,
          in_review: churches.filter((c: any) => c.kyc_state === 'KYC_IN_REVIEW').length,
          needs_info: churches.filter((c: any) => c.kyc_state === 'KYC_NEEDS_INFO').length,
          verified: churches.filter((c: any) => c.kyc_state === 'VERIFIED').length,
          approved_today: 0, // This would need a separate endpoint
          rejected_today: 0, // This would need a separate endpoint
        };
        setStats(stats);
      }
    } catch (error) {
      console.error('Error fetching KYC stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center text-gray-500">
          Failed to load KYC statistics
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">KYC Confirmation</h3>
        <Link
          to="/kyc-confirmation"
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
        >
          View All
          <ArrowRightIcon className="ml-1 h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <ClockIcon className="h-8 w-8 text-yellow-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-yellow-800">In Review</p>
              <p className="text-2xl font-bold text-yellow-900">{stats.in_review}</p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-8 w-8 text-orange-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-orange-800">Needs Info</p>
              <p className="text-2xl font-bold text-orange-900">{stats.needs_info}</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-blue-800">Verified</p>
              <p className="text-2xl font-bold text-blue-900">{stats.verified}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 text-gray-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-800">Total Pending</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_pending}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Today's Activity</span>
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-green-600">
              <CheckCircleIcon className="h-4 w-4 mr-1" />
              <span>{stats.approved_today} approved</span>
            </div>
            <div className="flex items-center text-red-600">
              <XCircleIcon className="h-4 w-4 mr-1" />
              <span>{stats.rejected_today} rejected</span>
            </div>
          </div>
        </div>
      </div>

      {stats.total_pending > 0 && (
        <div className="mt-4">
          <Link
            to="/kyc-confirmation"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md flex items-center justify-center"
          >
            Review Pending Applications
            <ArrowRightIcon className="ml-2 h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default KYCConfirmationWidget;

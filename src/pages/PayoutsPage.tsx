import React, { useState } from 'react';
import { 
  useGetPayoutsQuery, 
  useGetPendingPayoutsQuery, 
  useGetPayoutAnalyticsQuery,
  useTriggerChurchPayoutMutation,
  useRetryFailedPayoutMutation
} from '../store/services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useTheme } from '../contexts/ThemeContext';
import {
  CurrencyDollarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlayIcon,
  ArrowPathIcon,
  ChartBarIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';

const PayoutsPage: React.FC = () => {
  const { isDark } = useTheme();
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10); // Reduced for better overview
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPayout, setSelectedPayout] = useState<any>(null);
  const [showPayoutModal, setShowPayoutModal] = useState(false);

  const { data: payoutsResponse, isLoading, error } = useGetPayoutsQuery({
    page: currentPage,
    limit,
    status: statusFilter
  });

  const { data: pendingPayoutsResponse } = useGetPendingPayoutsQuery();
  const { data: analyticsResponse } = useGetPayoutAnalyticsQuery({ days: 30 });
  const [triggerPayout] = useTriggerChurchPayoutMutation();
  const [retryPayout] = useRetryFailedPayoutMutation();

  const payouts = payoutsResponse?.data?.payouts || [];
  const pagination = payoutsResponse?.data?.pagination;
  const total = pagination?.total || 0;
  const pendingPayouts = pendingPayoutsResponse?.data?.pending_payouts || [];
  const analytics = analyticsResponse?.data || {};

  const handleTriggerPayout = async (churchId: number) => {
    try {
      await triggerPayout({ church_id: churchId }).unwrap();
      // Show success notification instead of alert
      console.log('Payout triggered successfully for church:', churchId);
    } catch (error) {
      console.error('Failed to trigger payout:', error);
      // Show error notification instead of alert
    }
  };

  const handleRetryPayout = async (payoutId: number) => {
    try {
      await retryPayout({ payout_id: payoutId }).unwrap();
      // Show success notification instead of alert
      console.log('Payout retry initiated successfully for payout:', payoutId);
    } catch (error) {
      console.error('Failed to retry payout:', error);
      // Show error notification instead of alert
    }
  };

  const handlePayoutClick = (payout: any) => {
    setSelectedPayout(payout);
    setShowPayoutModal(true);
  };

  const closePayoutModal = () => {
    setShowPayoutModal(false);
    setSelectedPayout(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isDark ? 'bg-green-900/20 text-green-400 border border-green-800' : 'bg-green-100 text-green-800'
          }`}>
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Completed
          </span>
        );
      case 'pending':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isDark ? 'bg-yellow-900/20 text-yellow-400 border border-yellow-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            <ClockIcon className="w-3 h-3 mr-1" />
            Pending
          </span>
        );
      case 'failed':
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isDark ? 'bg-red-900/20 text-red-400 border border-red-800' : 'bg-red-100 text-red-800'
          }`}>
            <XCircleIcon className="w-3 h-3 mr-1" />
            Failed
          </span>
        );
      default:
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isDark ? 'bg-gray-700 text-gray-300 border border-gray-600' : 'bg-gray-100 text-gray-800'
          }`}>
            {status}
          </span>
        );
    }
  };

  // Payout Breakdown Modal Component
  const PayoutBreakdownModal = () => {
    if (!selectedPayout) return null;

    const breakdown = selectedPayout.payout_breakdown || {};
    const donorBreakdown = breakdown.donor_breakdown || [];
    const categoryBreakdown = breakdown.category_breakdown || {};

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={closePayoutModal}></div>
          
          <div className={`relative w-full max-w-4xl rounded-lg shadow-xl transition-all ${
            isDark ? 'bg-gray-800' : 'bg-white'
          }`}>
            {/* Modal Header */}
            <div className={`flex items-center justify-between p-6 border-b ${
              isDark ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <div>
                <h3 className={`text-lg font-semibold ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  Payout Breakdown - {selectedPayout.church_name}
                </h3>
                <p className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Period: {selectedPayout.period_start} to {selectedPayout.period_end}
                </p>
              </div>
              <button
                onClick={closePayoutModal}
                className={`rounded-md p-2 ${
                  isDark ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                }`}
              >
                <XCircleIcon className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 max-h-96 overflow-y-auto">
              {/* Payout Summary */}
              <div className={`mb-6 p-4 rounded-lg ${
                isDark ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <h4 className={`text-md font-medium mb-3 ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>Payout Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}>Gross Amount</p>
                    <p className={`text-lg font-semibold ${
                      isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}>{formatCurrency(selectedPayout.gross_donation_amount)}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}>System Fee</p>
                    <p className={`text-lg font-semibold ${
                      isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}>{formatCurrency(selectedPayout.system_fee_amount)}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}>Net Amount</p>
                    <p className={`text-lg font-semibold text-green-600`}>{formatCurrency(selectedPayout.net_payout_amount)}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}>Donors</p>
                    <p className={`text-lg font-semibold ${
                      isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}>{selectedPayout.donor_count}</p>
                  </div>
                </div>
              </div>

              {/* Donor Breakdown */}
              {donorBreakdown.length > 0 && (
                <div className="mb-6">
                  <h4 className={`text-md font-medium mb-3 ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>Donor Breakdown</h4>
                  <div className="space-y-2">
                    {donorBreakdown.map((donor: any, index: number) => (
                      <div key={index} className={`p-3 rounded-lg ${
                        isDark ? 'bg-gray-700' : 'bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className={`text-sm font-medium ${
                              isDark ? 'text-gray-100' : 'text-gray-900'
                            }`}>User ID: {donor.user_id}</p>
                            <p className={`text-xs ${
                              isDark ? 'text-gray-400' : 'text-gray-600'
                            }`}>
                              {donor.transaction_count} transactions • {donor.roundup_multiplier}x multiplier
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-sm font-semibold ${
                              isDark ? 'text-gray-100' : 'text-gray-900'
                            }`}>{formatCurrency(donor.donation_amount)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category Breakdown */}
              {Object.keys(categoryBreakdown).length > 0 && (
                <div>
                  <h4 className={`text-md font-medium mb-3 ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>Category Breakdown</h4>
                  <div className="space-y-2">
                    {Object.entries(categoryBreakdown).map(([category, amount]) => (
                      <div key={category} className={`p-3 rounded-lg ${
                        isDark ? 'bg-gray-700' : 'bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className={`text-sm font-medium capitalize ${
                              isDark ? 'text-gray-100' : 'text-gray-900'
                            }`}>
                              {category.replace(/_/g, ' ')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-sm font-semibold ${
                              isDark ? 'text-gray-100' : 'text-gray-900'
                            }`}>{formatCurrency(amount as number)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {donorBreakdown.length === 0 && Object.keys(categoryBreakdown).length === 0 && (
                <div className="text-center py-8">
                  <p className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>No detailed breakdown available for this payout.</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className={`flex justify-end p-6 border-t ${
              isDark ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <button
                onClick={closePayoutModal}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                  isDark 
                    ? 'bg-gray-700 text-gray-100 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className={`text-red-500 ${isDark ? 'text-red-400' : 'text-red-500'}`}>
          Error loading payouts. Please try again.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className={`text-2xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>Payout Management</h1>
            <p className={`mt-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>Complete payout overview and management dashboard</p>
          </div>
          <div className="flex items-end space-x-4">
            <div className="min-w-0 flex-shrink-0">
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>Filter History</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`pl-3 pr-8 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 appearance-none bg-no-repeat bg-right bg-[length:16px] min-w-[140px] ${
                  isDark 
                    ? 'border-gray-600 bg-gray-700 text-gray-100' 
                    : 'border-gray-300 bg-white text-gray-900'
                }`}
                style={{
                  backgroundImage: isDark 
                    ? `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23d1d5db' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`
                    : `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`
                }}
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>Total Processed</p>
              <p className={`text-2xl font-semibold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {formatCurrency(analytics.total_processed?.amount || 0)}
              </p>
              <p className={`text-xs ${
                isDark ? 'text-gray-500' : 'text-gray-500'
              }`}>{analytics.total_processed?.count || 0} payouts</p>
            </div>
          </div>
        </div>
        
        <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>Pending Amount</p>
              <p className={`text-2xl font-semibold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {formatCurrency(analytics.pending_net_amount || 0)}
              </p>
              <p className={`text-xs ${
                isDark ? 'text-gray-500' : 'text-gray-500'
              }`}>{pendingPayouts.length} churches</p>
            </div>
          </div>
        </div>
        
        <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>Success Rate</p>
              <p className={`text-2xl font-semibold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {analytics.success_rate || 0}%
              </p>
              <p className={`text-xs ${
                isDark ? 'text-gray-500' : 'text-gray-500'
              }`}>Last 30 days</p>
            </div>
          </div>
        </div>
        
        <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <XCircleIcon className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>Failed Payouts</p>
              <p className={`text-2xl font-semibold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {analytics.payout_stats?.failed?.count || 0}
              </p>
              <p className={`text-xs ${
                isDark ? 'text-gray-500' : 'text-gray-500'
              }`}>
                {formatCurrency(analytics.payout_stats?.failed?.amount || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Payouts Section */}
        <div className={`shadow rounded-lg transition-colors duration-200 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className={`px-6 py-4 border-b ${
            isDark ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className={`text-lg font-medium ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  Pending Payouts ({pendingPayouts.length})
                </h2>
                <p className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>Churches with unpaid donation batches</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                pendingPayouts.length > 0 
                  ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400' 
                  : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              }`}>
                {pendingPayouts.length > 0 ? 'Action Required' : 'All Caught Up'}
              </div>
            </div>
          </div>

          {pendingPayouts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircleIcon className="mx-auto h-10 w-10 text-green-400" />
              <h3 className={`mt-2 text-sm font-medium ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>No pending payouts</h3>
              <p className={`mt-1 text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>All eligible payouts have been processed.</p>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <div className="space-y-3 p-4">
                {pendingPayouts.slice(0, 5).map((payout: any) => (
                  <div key={payout.church_id} className={`p-4 rounded-lg border ${
                    isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className={`text-sm font-medium ${
                          isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>{payout.church_name}</div>
                        <div className={`text-xs ${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          ID: {payout.church_id} • {payout.donation_count} donations • {payout.days_pending} days
                        </div>
                        <div className={`text-xs ${
                          isDark ? 'text-gray-500' : 'text-gray-600'
                        }`}>
                          Gross: {formatCurrency(payout.gross_amount)} • Fee: {formatCurrency(payout.system_fee)}
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className={`text-sm font-medium ${
                            isDark ? 'text-gray-100' : 'text-gray-900'
                          }`}>{formatCurrency(payout.net_amount)}</div>
                          <div className="flex items-center mt-1">
                            {payout.ready_for_payout ? (
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                isDark ? 'bg-green-900/20 text-green-400 border border-green-800' : 'bg-green-100 text-green-800'
                              }`}>
                                <CheckCircleIcon className="w-3 h-3 mr-1" />
                                Ready
                              </span>
                            ) : !payout.has_stripe_account ? (
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                isDark ? 'bg-red-900/20 text-red-400 border border-red-800' : 'bg-red-100 text-red-800'
                              }`}>
                                <XCircleIcon className="w-3 h-3 mr-1" />
                                No Stripe
                              </span>
                            ) : (
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                isDark ? 'bg-yellow-900/20 text-yellow-400 border border-yellow-800' : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                <ClockIcon className="w-3 h-3 mr-1" />
                                Waiting
                              </span>
                            )}
                          </div>
                        </div>
                        {payout.ready_for_payout && (
                          <button
                            onClick={() => handleTriggerPayout(payout.church_id)}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700 transition-colors duration-200"
                          >
                            <PlayIcon className="w-3 h-3 mr-1" />
                            Trigger
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {pendingPayouts.length > 5 && (
                  <div className={`text-center py-2 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    <span className="text-xs">... and {pendingPayouts.length - 5} more pending payouts</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Recent Payout History Section */}
        <div className={`shadow rounded-lg transition-colors duration-200 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className={`px-6 py-4 border-b ${
            isDark ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className={`text-lg font-medium ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  Recent Payout History
                </h2>
                <p className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>Latest payout transactions</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                isDark ? 'bg-blue-900/20 text-blue-400' : 'bg-blue-100 text-blue-800'
              }`}>
                {payouts.length} total
              </div>
            </div>
          </div>

          {payouts.length === 0 ? (
            <div className="text-center py-8">
              <CurrencyDollarIcon className="mx-auto h-10 w-10 text-gray-400" />
              <h3 className={`mt-2 text-sm font-medium ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>No payout history</h3>
              <p className={`mt-1 text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>No payout history available for the selected filters.</p>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <div className="space-y-3 p-4">
                {payouts.slice(0, 5).map((payout: any) => (
                  <div 
                    key={payout.id} 
                    className={`p-4 rounded-lg border cursor-pointer transition-colors duration-200 ${
                      isDark ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                    onClick={() => handlePayoutClick(payout)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className={`text-sm font-medium ${
                          isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>{payout.church_name}</div>
                        <div className={`text-xs ${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          {formatDate(payout.created_at)}
                          {payout.processed_at && (
                            <span className={`ml-2 ${
                              isDark ? 'text-green-400' : 'text-green-600'
                            }`}>
                              • Processed: {formatDate(payout.processed_at)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                        <div className={`text-sm font-medium ${
                          isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>{formatCurrency(payout.net_payout_amount)}</div>
                          <div className="mt-1">
                            {getStatusBadge(payout.status)}
                          </div>
                        </div>
                        {payout.status === 'failed' && (
                          <button
                            onClick={() => handleRetryPayout(payout.id)}
                            className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700 transition-colors duration-200"
                          >
                            <ArrowPathIcon className="w-3 h-3 mr-1" />
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                    {payout.failure_reason && (
                      <div className={`mt-2 text-xs ${
                        isDark ? 'text-red-400' : 'text-red-600'
                      }`}>
                        Error: {payout.failure_reason}
                      </div>
                    )}
                  </div>
                ))}
                {payouts.length > 5 && (
                  <div className={`text-center py-2 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    <span className="text-xs">... and {payouts.length - 5} more payouts</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Complete Payout History Table */}
      <div className={`shadow rounded-lg transition-colors duration-200 ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className={`px-6 py-4 border-b ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className={`text-lg font-medium ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>Complete Payout History</h2>
              <p className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>Full payout transaction history with filtering</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <span className={`${
                  isDark ? 'text-gray-300' : 'text-gray-600'
                }`}>Showing </span>
                <span className={`font-medium ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>{((currentPage - 1) * limit) + 1}-{Math.min(currentPage * limit, total)}</span>
                <span className={`${
                  isDark ? 'text-gray-300' : 'text-gray-600'
                }`}> of {total} payouts</span>
              </div>
            </div>
          </div>
        </div>

        {payouts.length === 0 ? (
          <div className="text-center py-12">
            <CurrencyDollarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className={`mt-2 text-sm font-medium ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>No payouts found</h3>
            <p className={`mt-1 text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              No payout history available for the selected filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className={`min-w-full divide-y ${
              isDark ? 'divide-gray-700' : 'divide-gray-200'
            }`}>
              <thead className={isDark ? 'bg-gray-700' : 'bg-gray-50'}>
                <tr>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Church
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Amount
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Status
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Period
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Date
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${
                isDark ? 'bg-gray-800 divide-gray-700' : 'bg-white divide-gray-200'
              }`}>
                {payouts.map((payout: any) => (
                  <tr 
                    key={payout.id} 
                    className={`${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} cursor-pointer transition-colors duration-200`}
                    onClick={() => handlePayoutClick(payout)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-medium ${
                        isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>{payout.church_name}</div>
                      <div className={`text-sm ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>ID: {payout.church_id}</div>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                      isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}>
                      <div className="text-sm font-medium">{formatCurrency(payout.net_payout_amount)}</div>
                      <div className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        Gross: {formatCurrency(payout.gross_donation_amount)}
                      </div>
                      <div className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        Fee: {formatCurrency(payout.system_fee_amount)} ({payout.system_fee_percentage}%)
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(payout.status)}
                      {payout.failure_reason && (
                        <div className={`text-xs mt-1 ${
                          isDark ? 'text-red-400' : 'text-red-600'
                        }`}>
                          {payout.failure_reason}
                        </div>
                      )}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {payout.period_start && payout.period_end ? (
                        <div>
                          <div>{formatDate(payout.period_start)}</div>
                          <div className="text-xs">to {formatDate(payout.period_end)}</div>
                        </div>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      <div>{formatDate(payout.created_at)}</div>
                      {payout.processed_at && (
                        <div className={`text-xs ${
                          isDark ? 'text-green-400' : 'text-green-600'
                        }`}>
                          Processed: {formatDate(payout.processed_at)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {payout.status === 'failed' && (
                        <button
                          onClick={() => handleRetryPayout(payout.id)}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700 transition-colors duration-200"
                        >
                          <ArrowPathIcon className="w-3 h-3 mr-1" />
                          Retry
                        </button>
                      )}
                      {payout.stripe_transfer_id && (
                        <div className={`text-xs mt-1 ${
                          isDark ? 'text-gray-500' : 'text-gray-500'
                        }`}>
                          Stripe: {payout.stripe_transfer_id}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.total_pages > 1 && (
        <div className={`px-4 py-3 flex items-center justify-between border-t sm:px-6 transition-colors duration-200 ${
          isDark 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white border-gray-200'
        }`}>
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 ${
                isDark
                  ? 'border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600'
                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
              }`}
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === pagination.total_pages}
              className={`ml-3 relative inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 ${
                isDark
                  ? 'border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600'
                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
              }`}
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className={`text-sm ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Showing <span className="font-medium">{((currentPage - 1) * limit) + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * limit, total)}
                </span>{' '}
                of <span className="font-medium">{total}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md border text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 ${
                    isDark
                      ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'border-gray-300 bg-white text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === pagination.total_pages}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md border text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 ${
                    isDark
                      ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'border-gray-300 bg-white text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Payout Breakdown Modal */}
      {showPayoutModal && <PayoutBreakdownModal />}
    </div>
  );
};

export default PayoutsPage;

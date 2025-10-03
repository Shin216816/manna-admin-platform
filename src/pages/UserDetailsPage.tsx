import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetUserDetailsQuery, useUpdateUserStatusMutation, useGetUserDonationsQuery, useGetUserActivityQuery } from '../store/services/api';
import { useTheme } from '../contexts/ThemeContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  UserIcon, 
  ArrowLeftIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ClockIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  XCircleIcon,
  PauseIcon,
  PlayIcon,
  CogIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  KeyIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  EyeIcon,
  ArrowPathIcon,
  BanknotesIcon,
  CreditCardIcon,
  DocumentTextIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';

const UserDetailsPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  // Theme context available if needed
  const [activeTab, setActiveTab] = useState('overview');
  const [donationsPage, setDonationsPage] = useState(1);
  const [donationsLimit] = useState(10);

  // API queries
  const { data: userResponse, isLoading, error } = useGetUserDetailsQuery({ 
    id: parseInt(userId!) 
  });
  const { data: donationsResponse, isLoading: donationsLoading } = useGetUserDonationsQuery({
    id: parseInt(userId!),
    page: donationsPage,
    limit: donationsLimit
  });
  const { data: activityResponse, isLoading: activityLoading } = useGetUserActivityQuery({
    id: parseInt(userId!)
  });
  const [updateUserStatus] = useUpdateUserStatusMutation();

  const user = userResponse?.data?.user;
  const church = null; // Church data is not returned separately in the current API
  const stats = userResponse?.data?.user?.stats;
  const preferences = userResponse?.data?.user?.preferences;
  const donations = donationsResponse?.data?.donations || [];
  const donationsPagination = donationsResponse?.data?.pagination;
  const activity = activityResponse?.data;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusBadge = (status: boolean) => {
    if (status) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
          <CheckCircleIcon className="w-3 h-3 mr-1" />
          Active
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300">
          <XCircleIcon className="w-3 h-3 mr-1" />
          Inactive
        </span>
      );
    }
  };

  const getVerificationBadge = (isVerified: boolean, type: string) => {
    if (isVerified) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
          <ShieldCheckIcon className="w-3 h-3 mr-1" />
          {type} Verified
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
          <ClockIcon className="w-3 h-3 mr-1" />
          {type} Pending
        </span>
      );
    }
  };

  const handleStatusToggle = async () => {
    if (!user) return;
    
    try {
      await updateUserStatus({ 
        id: user.id, 
        status: user.is_active ? 'inactive' : 'active' 
      }).unwrap();
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <UserIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">User not found</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            The user you're looking for doesn't exist or has been removed.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate('/users')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Users
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: UserIcon },
    { id: 'donations', name: 'Donations', icon: CurrencyDollarIcon },
    { id: 'preferences', name: 'Preferences', icon: CogIcon },
    { id: 'activity', name: 'Activity', icon: ChartBarIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/users')}
              className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {user.first_name} {user.last_name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate(`/users/${user.id}/analytics`)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <ChartBarIcon className="h-4 w-4 mr-2" />
              Analytics
            </button>
            <button
              onClick={handleStatusToggle}
              className={`inline-flex items-center px-3 py-2 border shadow-sm text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                user.is_active
                  ? 'border-red-300 text-red-700 bg-white hover:bg-red-50 focus:ring-red-500'
                  : 'border-green-300 text-green-700 bg-white hover:bg-green-50 focus:ring-green-500'
              }`}
            >
              {user.is_active ? (
                <>
                  <PauseIcon className="h-4 w-4 mr-2" />
                  Deactivate
                </>
              ) : (
                <>
                  <PlayIcon className="h-4 w-4 mr-2" />
                  Activate
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* User Profile Card */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <div className="flex items-start space-x-6">
          <div className="flex-shrink-0">
            <UserIcon className="h-20 w-20 text-gray-400 dark:text-gray-500" />
          </div>
          <div className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Personal Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      {user.first_name} {user.middle_name ? user.middle_name + ' ' : ''}{user.last_name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <span className="text-sm text-gray-900 dark:text-gray-100">{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center space-x-3">
                      <PhoneIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                      <span className="text-sm text-gray-900 dark:text-gray-100">{user.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <span className="text-sm text-gray-900 dark:text-gray-100">Joined {formatDate(user.created_at)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Account Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Status:</span>
                    {getStatusBadge(user.is_active)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Email:</span>
                    {getVerificationBadge(user.is_email_verified, 'Email')}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Phone:</span>
                    {getVerificationBadge(user.is_phone_verified, 'Phone')}
                  </div>
                  {user.last_login && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Last Login:</span>
                      <span className="text-sm text-gray-900 dark:text-gray-100">{formatDateTime(user.last_login)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {user?.church_id && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Church Information</h3>
                <div className="flex items-center space-x-3">
                  <BuildingOfficeIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  <span className="text-sm text-gray-900 dark:text-gray-100">Church ID: {user.church_id}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center">
                    <CurrencyDollarIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Donations</p>
                      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {formatCurrency(stats?.total_donations || 0)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center">
                    <ChartBarIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Donation Count</p>
                      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {stats?.donation_count || 0}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center">
                    <CurrencyDollarIcon className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">This Month</p>
                      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {formatCurrency(stats?.this_month_donations || 0)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center">
                    <ClockIcon className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Active</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {user.last_login ? formatDate(user.last_login) : 'Never'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Account Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">User ID:</span>
                      <span className="text-sm text-gray-900 dark:text-gray-100">#{user.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Role:</span>
                      <span className="text-sm text-gray-900 dark:text-gray-100 capitalize">{user.role}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Created:</span>
                      <span className="text-sm text-gray-900 dark:text-gray-100">{formatDate(user.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Updated:</span>
                      <span className="text-sm text-gray-900 dark:text-gray-100">{formatDate(user.updated_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Verification Status</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Email Verification:</span>
                      {getVerificationBadge(user.is_email_verified, 'Email')}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Phone Verification:</span>
                      {getVerificationBadge(user.is_phone_verified, 'Phone')}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Account Status:</span>
                      {getStatusBadge(user.is_active)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Donations Tab */}
          {activeTab === 'donations' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Donation History</h3>
                </div>
                
                {donationsLoading ? (
                  <div className="p-6 text-center text-gray-500 dark:text-gray-400">Loading donations...</div>
                ) : donations.length === 0 ? (
                  <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                    <CurrencyDollarIcon className="h-12 w-12 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
                    <p>No donations found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Transactions
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Processed
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {donations.map((donation: any) => (
                          <tr key={donation.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                              {formatDateTime(donation.created_at)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                              {formatCurrency(donation.total_amount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                              {donation.transaction_count}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                donation.status === 'completed' 
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' 
                                  : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                              }`}>
                                {donation.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                              {donation.processed_at ? formatDateTime(donation.processed_at) : 'Pending'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Donations Pagination */}
                {donationsPagination && donationsPagination.total_pages > 1 && (
                  <div className="px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                    <div className="flex-1 flex justify-between sm:hidden">
                      <button
                        onClick={() => setDonationsPage(donationsPage - 1)}
                        disabled={donationsPage === 1}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setDonationsPage(donationsPage + 1)}
                        disabled={donationsPage === donationsPagination.total_pages}
                        className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          Showing <span className="font-medium">{((donationsPage - 1) * donationsLimit) + 1}</span> to{' '}
                          <span className="font-medium">
                            {Math.min(donationsPage * donationsLimit, donationsPagination.total)}
                          </span>{' '}
                          of <span className="font-medium">{donationsPagination.total}</span> results
                        </p>
                      </div>
                      <div>
                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                          <button
                            onClick={() => setDonationsPage(donationsPage - 1)}
                            disabled={donationsPage === 1}
                            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          <button
                            onClick={() => setDonationsPage(donationsPage + 1)}
                            disabled={donationsPage === donationsPagination.total_pages}
                            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </nav>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="space-y-6">
              {preferences ? (
                <div className="space-y-6">
                  {/* Basic Settings */}
                  <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Basic Settings</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Frequency</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 capitalize">{preferences.frequency || 'Not set'}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Multiplier</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{preferences.multiplier || 'Not set'}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pause Status</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{preferences.pause ? 'Paused' : 'Active'}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Cover Fees</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{preferences.cover_processing_fees ? 'Yes' : 'No'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Roundup Settings */}
                  <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Roundup Settings</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Roundups Enabled</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{preferences.roundups_enabled ? 'Yes' : 'No'}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Minimum Roundup</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {preferences.minimum_roundup ? formatCurrency(preferences.minimum_roundup) : 'Not set'}
                          </p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Monthly Cap</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {preferences.monthly_cap ? formatCurrency(preferences.monthly_cap) : 'No limit'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Advanced Settings */}
                  <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Advanced Settings</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Target Church ID</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {preferences.target_church_id || 'Not set'}
                          </p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Exclude Categories</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {preferences.exclude_categories || 'None'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Timestamps</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Created At</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {preferences.created_at ? formatDateTime(preferences.created_at) : 'Not available'}
                          </p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Updated</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {preferences.updated_at ? formatDateTime(preferences.updated_at) : 'Not available'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <CogIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No Preferences Set</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    This user hasn't configured their donation preferences yet.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <div className="space-y-6">
              {activityLoading ? (
                <div className="flex items-center justify-center h-64">
                  <LoadingSpinner size="lg" />
                </div>
              ) : activity ? (
                <div className="space-y-6">
                  {/* Activity Summary */}
                  <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Activity Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="flex items-center">
                          <BanknotesIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Donations</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                              {activity.activity_summary?.total_donations || 0}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="flex items-center">
                          <CurrencyDollarIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Amount</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                              {formatCurrency(activity.activity_summary?.total_donated || 0)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="flex items-center">
                          <ComputerDesktopIcon className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Sessions</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                              {activity.activity_summary?.active_sessions || 0}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="flex items-center">
                          <CalendarIcon className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Account Age</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                              {activity.activity_summary?.account_age_days || 0} days
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Login Activity */}
                  <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Login Activity</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Login</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {activity.login_activity?.last_login ? formatDateTime(activity.login_activity.last_login) : 'Never'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Account Created</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {activity.login_activity?.account_created ? formatDate(activity.login_activity.account_created) : 'Unknown'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Email Verified</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {activity.login_activity?.email_verified ? 'Yes' : 'No'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone Verified</p>
                          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {activity.login_activity?.phone_verified ? 'Yes' : 'No'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Active Sessions */}
                  {activity.session_activity && activity.session_activity.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Active Sessions</h3>
                      </div>
                      <div className="p-6">
                        <div className="space-y-4">
                          {activity.session_activity.map((session: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <div className="flex items-center space-x-4">
                                <ComputerDesktopIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {session.device_info?.device_type || 'Unknown Device'}
                                  </p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {session.ip_address} • {session.user_agent?.substring(0, 50)}...
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {session.last_activity ? formatDateTime(session.last_activity) : 'Unknown'}
                                </p>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  session.is_active 
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300'
                                }`}>
                                  {session.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Recent Donation Activity */}
                  {activity.donation_activity && activity.donation_activity.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Recent Donation Activity</h3>
                      </div>
                      <div className="p-6">
                        <div className="space-y-4">
                          {activity.donation_activity.slice(0, 5).map((donation: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <div className="flex items-center space-x-4">
                                <BanknotesIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {formatCurrency(donation.amount)}
                                  </p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {donation.transaction_count} transactions
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {donation.created_at ? formatDateTime(donation.created_at) : 'Unknown'}
                                </p>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  donation.status === 'completed' 
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                    : donation.status === 'pending'
                                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                                    : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                }`}>
                                  {donation.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Account Activity */}
                  {activity.account_activity && activity.account_activity.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Account Activity</h3>
                      </div>
                      <div className="p-6">
                        <div className="space-y-4">
                          {activity.account_activity.map((activity_item: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <div className="flex items-center space-x-4">
                                <InformationCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {activity_item.description}
                                  </p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {activity_item.action}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {activity_item.created_at ? formatDateTime(activity_item.created_at) : 'Unknown'}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Audit Activity */}
                  {activity.audit_activity && activity.audit_activity.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">System Activity</h3>
                      </div>
                      <div className="p-6">
                        <div className="space-y-4">
                          {activity.audit_activity.slice(0, 5).map((audit: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <div className="flex items-center space-x-4">
                                <EyeIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {audit.action}
                                  </p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {audit.resource_type} • {audit.ip_address}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {audit.created_at ? formatDateTime(audit.created_at) : 'Unknown'}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No Activity Data</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    No activity data available for this user.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDetailsPage;

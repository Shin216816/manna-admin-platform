import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetUserDetailsQuery, useGetUserAnalyticsQuery, useGetUserDonationsQuery } from '../store/services/api';
import { useTheme } from '../contexts/ThemeContext';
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
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// TypeScript interfaces for better type safety
interface MonthlyBreakdownItem {
  month: string;
  amount: number;
  count: number;
  [key: string]: any; // Add index signature for ChartDataInput compatibility
}

interface DonationItem {
  id: number;
  total_amount: number;
  transaction_count: number;
  status: string;
  created_at: string;
  processed_at?: string;
}

const UserAnalyticsPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [dateRange, setDateRange] = useState('30d'); // 7d, 30d, 90d, 1y, custom
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [donationsPage, setDonationsPage] = useState(1);
  const [donationsLimit] = useState(10);

  // Calculate date range based on selection
  const getDateRange = () => {
    const now = new Date();
    let startDate = new Date();
    
    switch (dateRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case 'custom':
        if (customStartDate && customEndDate) {
          return { start_date: customStartDate, end_date: customEndDate };
        }
        break;
    }
    
    return { 
      start_date: startDate.toISOString().split('T')[0], 
      end_date: now.toISOString().split('T')[0] 
    };
  };

  const { start_date, end_date } = getDateRange();

  // API queries
  const { data: userDetails, isLoading: userLoading } = useGetUserDetailsQuery({ id: parseInt(userId!) });
  const { data: analyticsData, isLoading: analyticsLoading } = useGetUserAnalyticsQuery({ 
    id: parseInt(userId!), 
    start_date, 
    end_date 
  });
  const { data: donationsData, isLoading: donationsLoading } = useGetUserDonationsQuery({ 
    id: parseInt(userId!), 
    page: donationsPage, 
    limit: donationsLimit 
  });

  const user = userDetails?.data?.user;
  const church = null; // Church data is not returned separately in the current API
  const preferences = userDetails?.data?.user?.preferences;
  const analytics = analyticsData?.data?.analytics;
  const monthlyBreakdown: MonthlyBreakdownItem[] = analyticsData?.data?.monthly_breakdown || [];
  const donations: DonationItem[] = donationsData?.data?.donations || [];
  const donationsPagination = donationsData?.data?.pagination;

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

  // Chart colors - responsive to dark mode
  const chartColors = isDark 
    ? ['#60A5FA', '#34D399', '#FBBF24', '#F87171', '#A78BFA'] // Lighter colors for dark mode
    : ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']; // Original colors for light mode

  if (userLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">Loading user details...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500 dark:text-red-400">User not found</div>
      </div>
    );
  }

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
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">User Analytics</h1>
              <p className="text-gray-600 dark:text-gray-400">Detailed analytics and insights for {user.first_name} {user.last_name}</p>
            </div>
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
                      <span className="text-sm text-gray-500">Last Login:</span>
                      <span className="text-sm text-gray-900">{formatDateTime(user.last_login)}</span>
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

      {/* Date Range Filter */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Analytics Period</h3>
        <div className="flex flex-wrap items-center space-x-4">
          <div className="flex space-x-2">
            {['7d', '30d', '90d', '1y'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  dateRange === range
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {range === '7d' ? '7 Days' : 
                 range === '30d' ? '30 Days' : 
                 range === '90d' ? '90 Days' : '1 Year'}
              </button>
            ))}
            <button
              onClick={() => setDateRange('custom')}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                dateRange === 'custom'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Custom
            </button>
          </div>
          
          {dateRange === 'custom' && (
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Period Total</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {analyticsLoading ? 'Loading...' : formatCurrency(analytics?.total_amount || 0)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                All time: {formatCurrency(analytics?.total_amount_all_time || 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Period Count</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {analyticsLoading ? 'Loading...' : analytics?.donation_count || 0}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                All time: {analytics?.total_donations_all_time || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Average Donation</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {analyticsLoading ? 'Loading...' : formatCurrency(analytics?.average_donation || 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Period Range</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {dateRange === '7d' ? '7 Days' : 
                 dateRange === '30d' ? '30 Days' : 
                 dateRange === '90d' ? '90 Days' : 
                 dateRange === '1y' ? '1 Year' : 'Custom'}
              </p>
              {analytics?.date_range?.period_days && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {analytics.date_range.period_days} days
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Analytics Info */}
      {analytics && (analytics.first_donation_date || analytics.last_donation_date) && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Donation Timeline</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {analytics.first_donation_date && (
              <div className="flex items-center space-x-3">
                <CalendarIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">First Donation</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {formatDate(analytics.first_donation_date)}
                  </p>
                </div>
              </div>
            )}
            {analytics.last_donation_date && (
              <div className="flex items-center space-x-3">
                <CalendarIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Donation</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {formatDate(analytics.last_donation_date)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Donations Line Chart */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Monthly Donation Trend</h3>
          {analyticsLoading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-gray-500 dark:text-gray-400">Loading chart...</div>
            </div>
          ) : monthlyBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }}
                  tickFormatter={(value: string) => {
                    const [year, month] = value.split('-');
                    return `${month}/${year.slice(2)}`;
                  }}
                />
                <YAxis tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: isDark ? '#374151' : '#ffffff',
                    border: isDark ? '1px solid #4b5563' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    color: isDark ? '#f9fafb' : '#111827'
                  }}
                  formatter={(value: any, name: string) => [
                    formatCurrency(value), 
                    name === 'amount' ? 'Amount' : 'Count'
                  ]}
                  labelFormatter={(label: string) => {
                    const [year, month] = label.split('-');
                    return `${month}/${year}`;
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke={chartColors[0]} 
                  strokeWidth={2}
                  name="Amount"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <ChartBarIcon className="h-12 w-12 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
                <p>No donation data available for this period</p>
              </div>
            </div>
          )}
        </div>

        {/* Donation Distribution Pie Chart */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Donation Distribution</h3>
          {analyticsLoading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-gray-500 dark:text-gray-400">Loading chart...</div>
            </div>
          ) : monthlyBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={monthlyBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props) => {
                    const { month, percent } = props.payload as MonthlyBreakdownItem & { percent: number };
                    return `${month}: ${(percent * 100).toFixed(0)}%`;
                  }}
                  outerRadius={80}
                  fill={chartColors[0]}
                  dataKey="amount"
                >
                  {monthlyBreakdown.map((entry: MonthlyBreakdownItem, index: number) => (
                    <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: isDark ? '#374151' : '#ffffff',
                    border: isDark ? '1px solid #4b5563' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    color: isDark ? '#f9fafb' : '#111827'
                  }}
                  formatter={(value: any) => [formatCurrency(value), 'Amount']}
                  labelFormatter={(label: string) => {
                    const [year, month] = label.split('-');
                    return `${month}/${year}`;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <ChartBarIcon className="h-12 w-12 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
                <p>No donation data available for this period</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Donation Preferences */}
      {preferences && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Donation Preferences</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Frequency</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{preferences.frequency || 'Not set'}</p>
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
      )}

      {/* Recent Donations */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Recent Donations</h3>
        </div>
        
        {donationsLoading ? (
          <div className="p-6 text-center text-gray-500 dark:text-gray-400">Loading donations...</div>
        ) : donations.length === 0 ? (
          <div className="p-6 text-center text-gray-500 dark:text-gray-400">
            <DocumentTextIcon className="h-12 w-12 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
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
                {donations.map((donation: DonationItem) => (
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
  );
};

export default UserAnalyticsPage;

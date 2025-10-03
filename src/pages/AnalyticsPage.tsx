import React, { useState, useEffect } from 'react';
import {
  useGetComprehensiveAnalyticsQuery,
  useGetSystemHealthAnalyticsQuery,
  useGetOperationalAnalyticsQuery,
  useGetFinancialDetailedQuery
} from '../store/services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useTheme } from '../contexts/ThemeContext';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
} from 'recharts';
import {
  UsersIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  BanknotesIcon,
  UserGroupIcon,
  DocumentTextIcon,
  CogIcon,
  HeartIcon,
  ShieldCheckIcon,
  ChartPieIcon,
  TableCellsIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

const AnalyticsPage: React.FC = () => {
  const { isDark } = useTheme();
  const [timeRange, setTimeRange] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Calculate date range based on timeRange
  useEffect(() => {
    const now = new Date();
    let start: Date;

    switch (timeRange) {
      case 'week':
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(now.toISOString().split('T')[0]);
  }, [timeRange]);

  // Fetch comprehensive analytics
  const { data: comprehensiveData, isLoading: comprehensiveLoading } = useGetComprehensiveAnalyticsQuery({
    start_date: startDate,
    end_date: endDate
  });

  const { data: systemHealth, isLoading: systemHealthLoading } = useGetSystemHealthAnalyticsQuery();
  const { data: operational, isLoading: operationalLoading } = useGetOperationalAnalyticsQuery();
  const { data: financialDetailed, isLoading: financialLoading, error: financialError } = useGetFinancialDetailedQuery({
    start_date: startDate,
    end_date: endDate
  });


  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatMonth = (monthString: string) => {
    const date = new Date(monthString + '-01');
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const formatChurchName = (name: string, maxLength: number = 20) => {
    return name.length > maxLength ? name.substring(0, maxLength) + '...' : name;
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'completed':
      case 'approved':
        return 'text-green-600 bg-green-100';
      case 'pending':
      case 'under_review':
        return 'text-yellow-600 bg-yellow-100';
      case 'inactive':
      case 'rejected':
      case 'failed':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColorDark = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'completed':
      case 'approved':
        return 'text-green-400 bg-green-900/20';
      case 'pending':
      case 'under_review':
        return 'text-yellow-400 bg-yellow-900/20';
      case 'inactive':
      case 'rejected':
      case 'failed':
        return 'text-red-400 bg-red-900/20';
      default:
        return 'text-gray-400 bg-gray-900/20';
    }
  };

  const getChartColor = (index: number) => {
    const colors = [
      '#3b82f6', // blue
      '#10b981', // emerald
      '#f59e0b', // amber
      '#ef4444', // red
      '#8b5cf6', // violet
      '#06b6d4', // cyan
      '#84cc16', // lime
      '#f97316', // orange
    ];
    return colors[index % colors.length];
  };

  const StatCard = ({ title, value, change, icon: Icon, color = 'blue', subtitle }: any) => (
    <div className={`overflow-hidden shadow rounded-lg transition-colors duration-200 ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className={`h-6 w-6 text-${color}-400`} aria-hidden="true" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className={`text-sm font-medium truncate ${isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>{title}</dt>
              <dd className={`text-lg font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>{value}</dd>
              {subtitle && (
                <dd className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>{subtitle}</dd>
              )}
            </dl>
          </div>
        </div>
      </div>
      {change !== undefined && (
        <div className={`px-5 py-3 ${isDark ? 'bg-gray-700' : 'bg-gray-50'
          }`}>
          <div className="text-sm">
            <span className={`font-medium flex items-center ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? (
                <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
              ) : (
                <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
              )}
              {formatPercentage(change)}
            </span>
            <span className={isDark ? 'text-gray-400' : 'text-gray-500'}> from last period</span>
          </div>
        </div>
      )}
    </div>
  );

  const ChartCard = ({ title, children, className = "" }: any) => (
    <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${className} ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
      <h3 className={`text-lg font-medium mb-4 ${isDark ? 'text-gray-100' : 'text-gray-900'
        }`}>{title}</h3>
      {children}
    </div>
  );

  const TabButton = ({ id, label, active, onClick }: any) => (
    <button
      onClick={() => onClick(id)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${active
          ? isDark
            ? 'bg-blue-600 text-white'
            : 'bg-blue-100 text-blue-700'
          : isDark
            ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
        }`}
    >
      {label}
    </button>
  );

  // Extract data from comprehensive response
  const platformData = comprehensiveData?.data?.platform;
  const revenueData = comprehensiveData?.data?.revenue;
  const userGrowthData = comprehensiveData?.data?.user_growth;
  const churchGrowthData = comprehensiveData?.data?.church_growth;
  const donationData = comprehensiveData?.data?.donations;
  const systemHealthData = comprehensiveData?.data?.system_health || systemHealth?.data;
  const operationalData = comprehensiveData?.data?.operational || operational?.data;

  if (comprehensiveLoading || systemHealthLoading || operationalLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>System Analytics</h1>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Comprehensive platform performance and insights</p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className={`border rounded-md px-3 py-2 text-sm transition-colors duration-200 ${isDark
                  ? 'border-gray-600 bg-gray-700 text-gray-100 focus:border-blue-500 focus:ring-blue-500'
                  : 'border-gray-300 bg-white text-gray-900 focus:border-blue-500 focus:ring-blue-500'
                }`}
            >
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="year">Last Year</option>
            </select>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={`border rounded-md px-3 py-2 text-sm transition-colors duration-200 ${isDark
                  ? 'border-gray-600 bg-gray-700 text-gray-100 focus:border-blue-500 focus:ring-blue-500'
                  : 'border-gray-300 bg-white text-gray-900 focus:border-blue-500 focus:ring-blue-500'
                }`}
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={`border rounded-md px-3 py-2 text-sm transition-colors duration-200 ${isDark
                  ? 'border-gray-600 bg-gray-700 text-gray-100 focus:border-blue-500 focus:ring-blue-500'
                  : 'border-gray-300 bg-white text-gray-900 focus:border-blue-500 focus:ring-blue-500'
                }`}
            />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={`shadow rounded-lg p-4 transition-colors duration-200 ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
        <div className="flex space-x-1">
          <TabButton
            id="overview"
            label="Overview"
            active={activeTab === 'overview'}
            onClick={setActiveTab}
          />
          <TabButton
            id="system"
            label="System Health"
            active={activeTab === 'system'}
            onClick={setActiveTab}
          />
          <TabButton
            id="financial"
            label="Financial"
            active={activeTab === 'financial'}
            onClick={setActiveTab}
          />
          <TabButton
            id="users"
            label="Users & Churches"
            active={activeTab === 'users'}
            onClick={setActiveTab}
          />
          <TabButton
            id="operational"
            label="Operations"
            active={activeTab === 'operational'}
            onClick={setActiveTab}
          />
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Users"
              value={platformData?.total_users ? formatNumber(platformData.total_users) : '0'}
              subtitle={`${platformData?.active_users || 0} active`}
              icon={UsersIcon}
              color="blue"
            />
            <StatCard
              title="Active Churches"
              value={platformData?.active_churches ? formatNumber(platformData.active_churches) : '0'}
              subtitle={`${platformData?.total_churches || 0} total`}
              icon={BuildingOfficeIcon}
              color="green"
            />
            <StatCard
              title="Total Revenue"
              value={revenueData?.revenue?.total ? formatCurrency(revenueData.revenue.total) : '$0'}
              subtitle={`${revenueData?.revenue?.count || 0} transactions`}
              icon={CurrencyDollarIcon}
              color="yellow"
            />
            <StatCard
              title="Total Donations"
              value={donationData?.donations?.count ? formatNumber(donationData.donations.count) : '0'}
              subtitle={donationData?.donations?.total_amount ? formatCurrency(donationData.donations.total_amount) : '$0'}
              icon={ChartBarIcon}
              color="purple"
            />
          </div>

          {/* System Health Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="System Status">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Pending KYC</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${isDark ? getStatusColorDark('pending') : getStatusColor('pending')
                    }`}>
                    {systemHealthData?.overview?.pending_kyc || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Recent Churches (7d)</span>
                  <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>
                    {systemHealthData?.overview?.recent_churches_7d || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Recent Users (7d)</span>
                  <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>
                    {systemHealthData?.overview?.recent_users_7d || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Active Referrals</span>
                  <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>
                    {systemHealthData?.referral_system?.active_referrals || 0}
                  </span>
                </div>
              </div>
            </ChartCard>

            <ChartCard title="KYC Status Breakdown">
              <div className="space-y-3">
                {systemHealthData?.kyc_breakdown && Object.entries(systemHealthData.kyc_breakdown).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className={`capitalize ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {status.replace('_', ' ')}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${status === 'approved' ? 'bg-green-500' :
                          status === 'pending_review' ? 'bg-yellow-500' :
                            status === 'rejected' ? 'bg-red-500' : 'bg-gray-500'
                        }`} />
                      <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>
                        {count as number}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* System Health Tab */}
      {activeTab === 'system' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Total Churches"
              value={systemHealthData?.overview?.total_churches || 0}
              icon={BuildingOfficeIcon}
              color="blue"
            />
            <StatCard
              title="Active Churches"
              value={systemHealthData?.overview?.active_churches || 0}
              icon={CheckCircleIcon}
              color="green"
            />
            <StatCard
              title="Pending KYC"
              value={systemHealthData?.overview?.pending_kyc || 0}
              icon={ClockIcon}
              color="yellow"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Church Status Distribution">
              <div className="space-y-3">
                {systemHealthData?.church_status_breakdown && Object.entries(systemHealthData.church_status_breakdown).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    <span className={`capitalize ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {status.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${isDark ? getStatusColorDark(status) : getStatusColor(status)
                      }`}>
                      {count as number}
                    </span>
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard title="Referral System Health">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Total Referrals</span>
                  <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>
                    {systemHealthData?.referral_system?.total_referrals || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Active Referrals</span>
                  <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>
                    {systemHealthData?.referral_system?.active_referrals || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Total Commissions</span>
                  <span className={isDark ? 'text-gray-100' : 'text-gray-900'}>
                    {formatCurrency(systemHealthData?.referral_system?.total_commissions || 0)}
                  </span>
                </div>
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* Financial Tab */}
      {activeTab === 'financial' && (
        <div className="space-y-8">
          {/* Loading State */}
          {financialLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Loading financial analytics...
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {financialError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                    Error loading financial data
                  </h3>
                  <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                    <p>Unable to load financial analytics. Please try again later.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Financial Content */}
          {!financialLoading && !financialError && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Revenue"
                  value={financialDetailed?.data?.summary?.total_revenue ? formatCurrency(financialDetailed.data.summary.total_revenue) : '$0'}
                  icon={CurrencyDollarIcon}
                  color="green"
                  subtitle="All time"
                />
                <StatCard
                  title="Monthly Revenue"
                  value={financialDetailed?.data?.monthly_breakdown?.length > 0 ? formatCurrency(financialDetailed.data.monthly_breakdown[financialDetailed.data.monthly_breakdown.length - 1].amount) : '$0'}
                  icon={ChartBarIcon}
                  color="blue"
                  subtitle="Latest month"
                />
                <StatCard
                  title="Average Donation"
                  value={financialDetailed?.data?.summary?.avg_transaction ? formatCurrency(financialDetailed.data.summary.avg_transaction) : '$0'}
                  icon={ArrowTrendingUpIcon}
                  color="purple"
                  subtitle="Per transaction"
                />
                <StatCard
                  title="Total Transactions"
                  value={financialDetailed?.data?.summary?.total_transactions || 0}
                  icon={DocumentTextIcon}
                  color="orange"
                  subtitle="Completed"
                />
              </div>

              {/* Revenue Growth Chart */}
              <ChartCard title="Monthly Revenue Growth Trend" className="h-96">
                {financialDetailed?.data?.monthly_breakdown?.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className={`text-4xl mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>📊</div>
                      <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        No revenue data available
                      </p>
                      <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        Revenue data will appear here once donations are processed
                      </p>
                    </div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={financialDetailed?.data?.monthly_breakdown || []}>
                      <defs>
                        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                      <XAxis
                        dataKey="month"
                        stroke={isDark ? '#9ca3af' : '#6b7280'}
                        fontSize={12}
                        tickFormatter={formatMonth}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis
                        stroke={isDark ? '#9ca3af' : '#6b7280'}
                        fontSize={12}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                        width={80}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? '#1f2937' : '#ffffff',
                          border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
                          borderRadius: '8px',
                          color: isDark ? '#f9fafb' : '#111827'
                        }}
                        formatter={(value: any, name: string, props: any) => [
                          formatCurrency(value),
                          'Revenue',
                          `Growth: ${props.payload.growth_rate >= 0 ? '+' : ''}${props.payload.growth_rate.toFixed(1)}%`
                        ]}
                        labelFormatter={(label) => `Month: ${formatMonth(label)}`}
                      />
                      <Area
                        type="monotone"
                        dataKey="amount"
                        stroke="#10b981"
                        fillOpacity={1}
                        fill="url(#revenueGradient)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              {/* Church Revenue Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Top Churches by Revenue" className="h-80">
                  {!financialDetailed?.data?.church_breakdown || financialDetailed.data.church_breakdown.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className={`text-4xl mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>🏛️</div>
                        <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          No church revenue data available
                        </p>
                        <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                          Church revenue data will appear here once donations are processed
                        </p>
                      </div>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[...financialDetailed.data.church_breakdown]
                          .sort((a: any, b: any) => b.total_revenue - a.total_revenue)
                          .slice(0, 8)
                          .map((church: any, index: number) => ({
                            ...church,
                            rank: index + 1,
                            displayName: formatChurchName(church.name, 12)
                          }))
                        }
                        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                      >
                        <defs>
                          <linearGradient id="churchRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.3} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                        <XAxis
                          dataKey="displayName"
                          stroke={isDark ? '#9ca3af' : '#6b7280'}
                          fontSize={10}
                          tick={{ fontSize: 9 }}
                          axisLine={false}
                          tickLine={false}
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis
                          stroke={isDark ? '#9ca3af' : '#6b7280'}
                          fontSize={12}
                          tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                          axisLine={false}
                          tickLine={false}
                          width={60}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? '#1f2937' : '#ffffff',
                            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
                            borderRadius: '8px',
                            color: isDark ? '#f9fafb' : '#111827',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                          }}
                          formatter={(value: any, name: string, props: any) => [
                            formatCurrency(value),
                            'Total Revenue',
                            `Rank: #${props.payload.rank}`,
                            `Donations: ${props.payload.donation_count}`,
                            `Avg: ${formatCurrency(props.payload.avg_donation)}`
                          ]}
                          labelFormatter={(label) => `Church: ${label}`}
                        />
                        <Bar
                          dataKey="total_revenue"
                          fill="url(#churchRevenueGradient)"
                          radius={[4, 4, 0, 0]}
                          maxBarSize={50}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </ChartCard>

                <ChartCard title="Revenue Distribution by Church" className="h-80">
                  {!financialDetailed?.data?.church_breakdown || financialDetailed.data.church_breakdown.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className={`text-4xl mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>📊</div>
                        <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          No church revenue data available
                        </p>
                      </div>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={financialDetailed.data.church_breakdown.slice(0, 6)}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }: { name?: string; percent?: number }) =>
                            `${formatChurchName(name || 'Unknown', 12)} ${((percent || 0) * 100).toFixed(0)}%`
                          }
                          outerRadius={90}
                          innerRadius={30}
                          fill="#8884d8"
                          dataKey="total_revenue"
                          paddingAngle={2}
                        >
                          {financialDetailed?.data?.church_breakdown?.slice(0, 6).map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={getChartColor(index)} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? '#1f2937' : '#ffffff',
                            border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
                            borderRadius: '8px',
                            color: isDark ? '#f9fafb' : '#111827'
                          }}
                          formatter={(value: any, name: string, props: any) => [
                            formatCurrency(value),
                            'Revenue',
                            `Donations: ${props.payload.donation_count}`,
                            `Avg: ${formatCurrency(props.payload.avg_donation)}`
                          ]}
                          labelFormatter={(label) => `Church: ${label}`}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </ChartCard>
              </div>

              {/* Transaction Analysis */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Transaction Volume vs Revenue" className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={financialDetailed?.data?.monthly_breakdown || []}>
                      <defs>
                        <linearGradient id="transactionGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.3} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                      <XAxis
                        dataKey="month"
                        stroke={isDark ? '#9ca3af' : '#6b7280'}
                        fontSize={12}
                        tick={{ fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={formatMonth}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis
                        stroke={isDark ? '#9ca3af' : '#6b7280'}
                        fontSize={12}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                        axisLine={false}
                        tickLine={false}
                        width={60}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? '#1f2937' : '#ffffff',
                          border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
                          borderRadius: '8px',
                          color: isDark ? '#f9fafb' : '#111827',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                        }}
                        formatter={(value: any, name: string, props: any) => [
                          formatCurrency(value),
                          'Revenue',
                          `Transactions: ${props.payload.count}`,
                          `Growth: ${props.payload.growth_rate >= 0 ? '+' : ''}${props.payload.growth_rate.toFixed(1)}%`,
                          `Avg: ${formatCurrency(props.payload.avg_amount)}`
                        ]}
                        labelFormatter={(label) => `Month: ${formatMonth(label)}`}
                      />
                      <Bar
                        dataKey="amount"
                        fill="url(#transactionGradient)"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={50}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Revenue Growth Rate" className="h-80">
                  <div className="space-y-3 h-[230px] overflow-y-auto pr-2">
                    {financialDetailed?.data?.monthly_breakdown?.map((item: any, index: number) => {
                      const growthRate = item.growth_rate || 0;

                      return (
                        <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'
                          }`}>
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'
                              }`}>{item.month}</div>
                            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'
                              }`}>
                              {item.count} transactions
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0 ml-4">
                            <div className={`text-sm font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'
                              }`}>
                              {formatCurrency(item.amount)}
                            </div>
                            <div className={`text-xs flex items-center justify-end ${growthRate >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                              {growthRate >= 0 ? (
                                <ArrowTrendingUpIcon className="w-3 h-3 mr-1" />
                              ) : (
                                <ArrowTrendingDownIcon className="w-3 h-3 mr-1" />
                              )}
                              {Math.abs(growthRate).toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      );
                    }) || (
                        <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                          No revenue data available
                        </div>
                      )}
                  </div>
                </ChartCard>
              </div>

              {/* Financial Metrics Summary */}
              <ChartCard title="Financial Performance Summary">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className={`p-6 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>Revenue Efficiency</h3>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isDark ? 'bg-green-900' : 'bg-green-100'
                        }`}>
                        <ChartBarIcon className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                    <div className={`text-2xl font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                      {financialDetailed?.data?.summary?.avg_transaction ? formatCurrency(financialDetailed.data.summary.avg_transaction) : '$0'}
                    </div>
                    <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                      Average per transaction
                    </div>
                  </div>

                  <div className={`p-6 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>Transaction Volume</h3>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isDark ? 'bg-blue-900' : 'bg-blue-100'
                        }`}>
                        <DocumentTextIcon className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                    <div className={`text-2xl font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                      {financialDetailed?.data?.summary?.total_transactions || 0}
                    </div>
                    <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                      Total transactions
                    </div>
                  </div>

                  <div className={`p-6 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>Growth Rate</h3>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isDark ? 'bg-purple-900' : 'bg-purple-100'
                        }`}>
                        <ArrowTrendingUpIcon className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                    <div className={`text-2xl font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                      {(() => {
                        const monthlyData = financialDetailed?.data?.monthly_breakdown || [];
                        if (monthlyData.length < 2) return '0%';
                        const latest = monthlyData[monthlyData.length - 1];
                        return latest ? `${latest.growth_rate >= 0 ? '+' : ''}${latest.growth_rate.toFixed(1)}%` : '0%';
                      })()}
                    </div>
                    <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                      Month over month
                    </div>
                  </div>
                </div>
              </ChartCard>
            </>
          )}
        </div>
      )}

      {/* Users & Churches Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StatCard
              title="Total Users"
              value={platformData?.total_users || 0}
              subtitle={`${platformData?.active_users || 0} active`}
              icon={UsersIcon}
              color="blue"
            />
            <StatCard
              title="Total Churches"
              value={platformData?.total_churches || 0}
              subtitle={`${platformData?.active_churches || 0} active`}
              icon={BuildingOfficeIcon}
              color="green"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="User Growth">
              <div className="space-y-3">
                {userGrowthData?.monthly_growth?.map((item: any, index: number) => (
                  <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                    <div>
                      <div className={`text-sm font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>{item.month}</div>
                      <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>{item.new_users} new users</div>
                    </div>
                    <div className={`text-sm font-medium ${userGrowthData?.growth_rate > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                      {formatPercentage(userGrowthData?.growth_rate || 0)}
                    </div>
                  </div>
                )) || (
                    <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                      No user growth data available
                    </div>
                  )}
              </div>
            </ChartCard>

            <ChartCard title="Church Growth">
              <div className="space-y-3">
                {churchGrowthData?.monthly_growth?.map((item: any, index: number) => (
                  <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                    <div>
                      <div className={`text-sm font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>{item.month}</div>
                      <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>{item.new_churches} churches</div>
                    </div>
                    <div className={`text-sm font-medium ${churchGrowthData?.growth_rate > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                      {formatPercentage(churchGrowthData?.growth_rate || 0)}
                    </div>
                  </div>
                )) || (
                    <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                      No church growth data available
                    </div>
                  )}
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* Operational Tab */}
      {activeTab === 'operational' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Payouts"
              value={operationalData?.payouts?.total || 0}
              subtitle={`${operationalData?.payouts?.completed || 0} completed`}
              icon={BanknotesIcon}
              color="green"
            />
            <StatCard
              title="Pending Payouts"
              value={operationalData?.payouts?.pending || 0}
              icon={ClockIcon}
              color="yellow"
            />
            <StatCard
              title="Total Donations"
              value={operationalData?.donations?.total || 0}
              subtitle={`${operationalData?.donations?.completed || 0} completed`}
              icon={HeartIcon}
              color="red"
            />
            <StatCard
              title="Payout Amount"
              value={operationalData?.payouts?.total_amount ? formatCurrency(operationalData.payouts.total_amount) : '$0'}
              icon={CurrencyDollarIcon}
              color="blue"
            />
          </div>

          <ChartCard title="Top Performing Churches">
            <div className="space-y-3">
              {operationalData?.top_churches?.map((church: any, index: number) => (
                <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'
                  }`}>
                  <div>
                    <div className={`text-sm font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>{church.name}</div>
                    <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>{church.payout_count} payouts</div>
                  </div>
                  <div className={`text-sm font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}>
                    {formatCurrency(church.total_payouts)}
                  </div>
                </div>
              )) || (
                  <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                    No church performance data available
                  </div>
                )}
            </div>
          </ChartCard>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;

import React, { useState, useEffect } from 'react';
import { 
  UsersIcon, 
  BuildingOfficeIcon, 
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ArrowPathIcon,
  BanknotesIcon,
  EyeIcon,
  PlayIcon,
  CogIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar
} from 'recharts';
import Card from '../components/design-system/Card';
import Button from '../components/design-system/Button';
import StatusBadge from '../components/design-system/StatusBadge';
import { useTheme } from '../contexts/ThemeContext';
import { 
  useGetDashboardOverviewQuery,
  useGetRealtimeMetricsQuery,
  useGetPayoutManagementQuery,
  useGetPayoutCountdownQuery,
  useGetDailyDonationsQuery,
  useGetTomorrowDonorsQuery,
  useGetKYCStatisticsQuery,
  useGetDashboardSystemHealthQuery
} from '../store/services/api';

// Chart color schemes
const CHART_COLORS = {
  primary: '#3B82F6',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#8B5CF6',
  gradient: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316']
};

const DashboardPage: React.FC = () => {
  const { isDark } = useTheme();
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [countdownData, setCountdownData] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Data fetching
  const { data: overview, isLoading: overviewLoading, error: overviewError, refetch: refetchOverview } = useGetDashboardOverviewQuery({});
  const { data: realtimeMetrics, isLoading: realtimeLoading, error: realtimeError, refetch: refetchRealtime } = useGetRealtimeMetricsQuery();
  const { data: payoutManagement, isLoading: payoutLoading, error: payoutError, refetch: refetchPayouts } = useGetPayoutManagementQuery();
  const { data: payoutCountdown, isLoading: countdownLoading, error: countdownError, refetch: refetchCountdown } = useGetPayoutCountdownQuery();
  const { data: dailyDonations, isLoading: dailyLoading, error: dailyError, refetch: refetchDaily } = useGetDailyDonationsQuery({});
  const { data: tomorrowDonors, isLoading: tomorrowLoading, error: tomorrowError, refetch: refetchTomorrow } = useGetTomorrowDonorsQuery();
  const { data: kycStats, isLoading: kycLoading, refetch: refetchKYC } = useGetKYCStatisticsQuery();
  const { data: systemHealth, refetch: refetchSystem } = useGetDashboardSystemHealthQuery();

  // Update countdown data when fetched from backend
  useEffect(() => {
    if (payoutCountdown?.data) {
      setCountdownData(payoutCountdown.data);
    }
  }, [payoutCountdown]);

  // Real-time countdown updates every second
  useEffect(() => {
    const countdownInterval = setInterval(() => {
      setCurrentTime(new Date());
      
      if (countdownData?.next_payout_date) {
        const nextPayoutDate = new Date(countdownData.next_payout_date);
        const now = new Date();
        const timeDiff = nextPayoutDate.getTime() - now.getTime();
        
        if (timeDiff > 0) {
          const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
          
          setCountdownData((prev: any) => ({
            ...prev,
            time_remaining: {
              total_seconds: Math.floor(timeDiff / 1000),
              days,
              hours,
              minutes,
              seconds
            },
            formatted_time_remaining: days > 0 
              ? `${days}d ${hours}h ${minutes}m ${seconds}s`
              : hours > 0 
                ? `${hours}h ${minutes}m ${seconds}s`
                : `${minutes}m ${seconds}s`,
            is_overdue: false
          }));
        } else {
          setCountdownData((prev: any) => ({
            ...prev,
            formatted_time_remaining: 'Overdue',
            is_overdue: true
          }));
        }
      }
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [countdownData?.next_payout_date]);

  // Real-time updates for other data
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated(new Date());
      // Refetch critical data every 30 seconds
      refetchRealtime();
      refetchSystem();
      refetchCountdown(); // Refresh countdown data from backend
      refetchDaily(); // Refresh daily donations
      refetchTomorrow(); // Refresh tomorrow's donors
    }, 30000);

    return () => clearInterval(interval);
  }, [refetchRealtime, refetchSystem, refetchCountdown, refetchDaily, refetchTomorrow]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchOverview(),
        refetchRealtime(),
        refetchPayouts(),
        refetchCountdown(),
        refetchDaily(),
        refetchTomorrow(),
        refetchKYC(),
        refetchSystem()
      ]);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Utility functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatTimeRemaining = (targetDate: string) => {
    const now = new Date();
    const target = new Date(targetDate);
    const diff = target.getTime() - now.getTime();
    
    if (diff <= 0) return 'Overdue';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? (
      <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
    ) : (
      <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />
    );
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };


  // Get payout countdown from local state (updated every second)
  const timeRemaining = countdownData?.formatted_time_remaining || 'Loading...';
  const isOverdue = countdownData?.is_overdue || false;

  // Loading state
  if (overviewLoading && realtimeLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Comprehensive platform management and oversight</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            loading={isRefreshing}
            icon={<ArrowPathIcon className="h-4 w-4" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* System Alerts */}
      {(overviewError || realtimeError || payoutError || countdownError || dailyError || tomorrowError) && (
        <Card variant="outlined" className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
          <div className="flex items-center space-x-3">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-600 dark:text-red-400" />
            <div>
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">System Error</h3>
              <p className="text-sm text-red-700 dark:text-red-300">
                Some data could not be loaded. Please refresh or contact support.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Critical Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Next Payout Countdown */}
        <Card className={`bg-gradient-to-br ${isOverdue 
          ? 'from-red-50 to-orange-100 dark:from-red-900/20 dark:to-orange-900/20 border-red-200 dark:border-red-800' 
          : countdownData?.time_remaining && countdownData.time_remaining.total_seconds < 3600
            ? 'from-orange-50 to-yellow-100 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200 dark:border-orange-800'
            : 'from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${isOverdue 
                ? 'bg-red-100 dark:bg-red-900/30' 
                : countdownData?.time_remaining && countdownData.time_remaining.total_seconds < 3600
                  ? 'bg-orange-100 dark:bg-orange-900/30'
                  : 'bg-blue-100 dark:bg-blue-900/30'
              }`}>
                <ClockIcon className={`h-6 w-6 ${isOverdue 
                  ? 'text-red-600 dark:text-red-400' 
                  : countdownData?.time_remaining && countdownData.time_remaining.total_seconds < 3600
                    ? 'text-orange-600 dark:text-orange-400'
                    : 'text-blue-600 dark:text-blue-400'
                }`} />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className={`text-sm font-medium ${isOverdue 
                ? 'text-red-900 dark:text-red-100' 
                : countdownData?.time_remaining && countdownData.time_remaining.total_seconds < 3600
                  ? 'text-orange-900 dark:text-orange-100'
                  : 'text-blue-900 dark:text-blue-100'
              }`}>Next Payout</p>
              <p className={`text-2xl font-bold ${isOverdue 
                ? 'text-red-900 dark:text-red-100' 
                : countdownData?.time_remaining && countdownData.time_remaining.total_seconds < 3600
                  ? 'text-orange-900 dark:text-orange-100'
                  : 'text-blue-900 dark:text-blue-100'
              }`}>{timeRemaining}</p>
              {countdownData?.time_remaining && countdownData.time_remaining.total_seconds < 3600 && !isOverdue && (
                <p className={`text-xs ${countdownData.time_remaining.total_seconds < 3600
                  ? 'text-orange-700 dark:text-orange-300'
                  : 'text-blue-700 dark:text-blue-300'
                }`}>
                  {countdownData.time_remaining.seconds}s remaining
                </p>
              )}
              <p className={`text-xs ${isOverdue 
                ? 'text-red-700 dark:text-red-300' 
                : countdownData?.time_remaining && countdownData.time_remaining.total_seconds < 3600
                  ? 'text-orange-700 dark:text-orange-300'
                  : 'text-blue-700 dark:text-blue-300'
              }`}>{isOverdue ? 'Overdue' : 'Until next payout'}</p>
            </div>
          </div>
        </Card>

        {/* Pending Payouts */}
        <Card className="bg-gradient-to-br from-yellow-50 to-orange-100 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <BanknotesIcon className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">Pending Payouts</p>
              <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                {payoutLoading ? '...' : (payoutManagement?.data?.summary?.total_churches || '0')}
              </p>
              <p className="text-xs text-yellow-700 dark:text-yellow-300">Churches ready</p>
            </div>
          </div>
        </Card>

        {/* Total Revenue */}
        <Card className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <CurrencyDollarIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-green-900 dark:text-green-100">Total Revenue</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                {overviewLoading ? '...' : (overview?.data?.revenue?.total_revenue ? formatCurrency(overview.data.revenue.total_revenue) : '$0')}
              </p>
              <div className="flex items-center mt-1">
                {overview?.data?.growth && getGrowthIcon(overview.data.growth.revenue_growth)}
                <span className={`text-xs ${overview?.data?.growth ? getGrowthColor(overview.data.growth.revenue_growth) : 'text-gray-500'}`}>
                  {overview?.data?.growth ? Math.abs(overview.data.growth.revenue_growth).toFixed(1) : '...'}%
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Active Users */}
        <Card className="bg-gradient-to-br from-purple-50 to-violet-100 dark:from-purple-900/20 dark:to-violet-900/20 border-purple-200 dark:border-purple-800">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <UsersIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-purple-900 dark:text-purple-100">Active Users</p>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                {overviewLoading ? '...' : (overview?.data?.overview?.active_users ? formatNumber(overview.data.overview.active_users) : '0')}
              </p>
              <div className="flex items-center mt-1">
                {overview?.data?.growth && getGrowthIcon(overview.data.growth.user_growth)}
                <span className={`text-xs ${overview?.data?.growth ? getGrowthColor(overview.data.growth.user_growth) : 'text-gray-500'}`}>
                  {overview?.data?.growth ? Math.abs(overview.data.growth.user_growth).toFixed(1) : '...'}%
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Payout Management Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Payouts Analytics */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Payouts</h3>
            <Button variant="ghost" size="sm" icon={<EyeIcon className="h-4 w-4" />}>
              View All
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Total Pending Amount */}
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {payoutLoading ? '...' : (payoutManagement?.data?.summary?.total_amount ? formatCurrency(payoutManagement.data.summary.total_amount) : '$0')}
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">Total Pending</p>
            </div>
            {/* Total Donations */}
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {payoutLoading ? '...' : (payoutManagement?.data?.summary?.total_donations || '0')}
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">Total Donations</p>
            </div>
          </div>
          <div className="space-y-3">
            {payoutLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : payoutManagement?.data?.pending_payouts?.length > 0 ? (
              payoutManagement.data.pending_payouts.slice(0, 3).map((payout: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <BuildingOfficeIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{payout.church_name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {payout.donation_count} donations • {payout.donor_count} donors
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {payout.days_pending} days pending
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(payout.total_amount)}
                    </p>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {payout.ready_for_payout ? 'Ready' : 'Waiting'}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No pending payouts
              </div>
            )}
          </div>
        </Card>

        {/* Payout Analytics */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Payout Analytics</h3>
            <div className="flex space-x-2">
              <Button variant="ghost" size="sm">7d</Button>
              <Button variant="ghost" size="sm">30d</Button>
              <Button variant="ghost" size="sm">90d</Button>
            </div>
          </div>
          <div className="space-y-4">
            {/* Analytics Cards Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {payoutLoading ? '...' : (payoutManagement?.data?.summary?.total_churches || '0')}
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">Churches Ready</p>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {payoutLoading ? '...' : (payoutManagement?.data?.summary?.total_donors || '0')}
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300">Total Donors</p>
              </div>
            </div>
            
            {/* Next Payout Info */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-900 dark:text-purple-100">Next Payout</p>
                  <p className="text-lg font-semibold text-purple-900 dark:text-purple-100">
                    {payoutLoading ? '...' : (payoutManagement?.data?.next_payout?.date ? new Date(payoutManagement.data.next_payout.date).toLocaleDateString() : 'N/A')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-purple-700 dark:text-purple-300">Days Until</p>
                  <p className="text-lg font-bold text-purple-900 dark:text-purple-100">
                    {payoutLoading ? '...' : (payoutManagement?.data?.next_payout?.days_until || '0')}
                  </p>
                </div>
              </div>
            </div>

            {/* Recent Payout History */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white">Recent Payouts</h4>
              {payoutLoading ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              ) : payoutManagement?.data?.payout_history?.length > 0 ? (
                payoutManagement.data.payout_history.slice(0, 3).map((payout: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {payout.date ? new Date(payout.date).toLocaleDateString() : 'N/A'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {payout.count} payouts
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(payout.amount)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No recent payouts
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Daily Donations & Tomorrow's Donors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Donations */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Today's Donations</h3>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {dailyDonations?.data?.date || new Date().toLocaleDateString()}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Total Donors Today */}
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {dailyLoading ? '...' : (dailyDonations?.data?.total_donors || '0')}
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">Donors Today</p>
            </div>
            {/* Total Amount Today */}
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {dailyLoading ? '...' : (dailyDonations?.data?.total_estimated_amount ? formatCurrency(dailyDonations.data.total_estimated_amount) : '$0')}
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">Estimated Amount</p>
            </div>
          </div>
          <div className="space-y-3">
            {dailyLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : dailyDonations?.data?.donors?.length > 0 ? (
              dailyDonations.data.donors.slice(0, 5).map((donor: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <UsersIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{donor.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {donor.frequency} • {donor.multiplier}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(donor.estimated_amount)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No donations scheduled for today
              </div>
            )}
          </div>
        </Card>

        {/* Tomorrow's Donors */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tomorrow's Donors</h3>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {tomorrowDonors?.data?.date || new Date(Date.now() + 86400000).toLocaleDateString()}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Total Donors Tomorrow */}
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {tomorrowLoading ? '...' : (tomorrowDonors?.data?.total_donors || '0')}
              </p>
              <p className="text-sm text-purple-700 dark:text-purple-300">Donors Tomorrow</p>
            </div>
            {/* Total Amount Tomorrow */}
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {tomorrowLoading ? '...' : (tomorrowDonors?.data?.total_estimated_amount ? formatCurrency(tomorrowDonors.data.total_estimated_amount) : '$0')}
              </p>
              <p className="text-sm text-orange-700 dark:text-orange-300">Estimated Amount</p>
            </div>
          </div>
          <div className="space-y-3">
            {tomorrowLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : tomorrowDonors?.data?.donors?.length > 0 ? (
              tomorrowDonors.data.donors.slice(0, 5).map((donor: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                      <UsersIcon className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{donor.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {donor.frequency} • {donor.multiplier}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(donor.estimated_amount)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No donations scheduled for tomorrow
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Real-time Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Health */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">System Health</h3>
            <StatusBadge 
              status={systemHealth?.data?.status || 'unknown'} 
              variant="dot" 
              size="sm"
            />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">CPU Usage</span>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${systemHealth?.data?.cpu_usage || 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {systemHealth?.data?.cpu_usage || 0}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Memory Usage</span>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ width: `${systemHealth?.data?.memory_usage || 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {systemHealth?.data?.memory_usage || 0}%
              </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Response Time</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {systemHealth?.data?.response_time_avg || 0}ms
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Uptime</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {systemHealth?.data?.uptime || '99.9%'}
              </span>
            </div>
          </div>
        </Card>

        {/* Real-time Activity */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Real-time Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Donations (Last Hour)</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {realtimeLoading ? '...' : (realtimeMetrics?.data?.business_metrics?.donations_last_hour || '0')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Revenue (Last Hour)</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {realtimeLoading ? '...' : (realtimeMetrics?.data?.business_metrics?.revenue_last_hour ? formatCurrency(realtimeMetrics.data.business_metrics.revenue_last_hour) : '$0')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Active Sessions</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {realtimeLoading ? '...' : (realtimeMetrics?.data?.business_metrics?.active_sessions || '0')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Processing Rate</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {realtimeLoading ? '...' : '98.5%'}
              </span>
            </div>
          </div>
        </Card>

        {/* KYC Status */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">KYC Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Pending</span>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  {kycLoading ? '...' : (kycStats?.data?.pending_count || '0')}
                </span>
                <StatusBadge status="pending" size="sm" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Approved</span>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  {kycLoading ? '...' : (kycStats?.data?.approved_count || '0')}
                </span>
                <StatusBadge status="approved" size="sm" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Rejected</span>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  {kycLoading ? '...' : (kycStats?.data?.rejected_count || '0')}
                </span>
                <StatusBadge status="rejected" size="sm" />
              </div>
            </div>
            <div className="pt-2">
              <Button variant="secondary" size="sm" className="w-full">
                Review KYC Applications
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Revenue Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overview?.data?.revenue_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                <XAxis 
                  dataKey="month" 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                />
                <YAxis 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#1f2937' : '#ffffff',
                    border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    color: isDark ? '#f9fafb' : '#111827'
                  }}
                  formatter={(value: any) => [formatCurrency(value), 'Revenue']}
                />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                  stroke={CHART_COLORS.primary} 
                  strokeWidth={3}
                  dot={{ fill: CHART_COLORS.primary, strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: CHART_COLORS.primary, strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
          </div>
        </Card>

        {/* User Growth */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Growth</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.data?.user_growth_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                <XAxis 
                  dataKey="month" 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                />
                <YAxis 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#1f2937' : '#ffffff',
                    border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    color: isDark ? '#f9fafb' : '#111827'
                  }}
                  formatter={(value: any) => [formatNumber(value), 'Users']}
                />
                <Bar 
                  dataKey="users" 
                  fill={CHART_COLORS.success}
                  radius={[4, 4, 0, 0]}
                />
            </BarChart>
          </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top Performing Churches */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Top Performing Churches</h3>
          <Button variant="ghost" size="sm" icon={<EyeIcon className="h-4 w-4" />}>
            View All
          </Button>
        </div>
        <div className="space-y-3">
          {overview?.data?.top_churches ? (
            overview.data.top_churches.map((church: { name: string; revenue: number; donation_count: number }, index: number) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                    #{index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{church.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{church.donation_count} donations</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(church.revenue)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total Revenue</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {overviewLoading ? 'Loading...' : 'No data available'}
            </div>
          )}
        </div>
      </Card>

      {/* Quick Actions */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button variant="secondary" className="h-20 flex flex-col items-center justify-center space-y-2">
            <PlayIcon className="h-6 w-6" />
            <span className="text-sm">Process Payouts</span>
          </Button>
          <Button variant="secondary" className="h-20 flex flex-col items-center justify-center space-y-2">
            <EyeIcon className="h-6 w-6" />
            <span className="text-sm">Review KYC</span>
          </Button>
          <Button variant="secondary" className="h-20 flex flex-col items-center justify-center space-y-2">
            <UsersIcon className="h-6 w-6" />
            <span className="text-sm">Manage Users</span>
          </Button>
          <Button variant="secondary" className="h-20 flex flex-col items-center justify-center space-y-2">
            <CogIcon className="h-6 w-6" />
            <span className="text-sm">System Settings</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;
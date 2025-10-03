import React from 'react';
import { useGetSystemStatusQuery, useGetDashboardSystemHealthQuery, useGetSystemPerformanceQuery } from '../store/services/api';
import { 
  ServerIcon, 
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useTheme } from '../contexts/ThemeContext';

const SystemPage: React.FC = () => {
  const { isDark } = useTheme();
  const { data: systemStatus, isLoading: statusLoading } = useGetSystemStatusQuery();
  const { data: systemHealth, isLoading: healthLoading } = useGetDashboardSystemHealthQuery();
  const { data: systemPerformance, isLoading: performanceLoading } = useGetSystemPerformanceQuery();

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'healthy':
      case 'online':
      case 'operational':
        return <CheckCircleIcon className="h-5 w-5 text-green-400" />;
      case 'warning':
      case 'degraded':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />;
      case 'error':
      case 'offline':
      case 'down':
        return <XCircleIcon className="h-5 w-5 text-red-400" />;
      default:
        return <ServerIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'healthy':
      case 'online':
      case 'operational':
        return 'text-green-600';
      case 'warning':
      case 'degraded':
        return 'text-yellow-600';
      case 'error':
      case 'offline':
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (statusLoading || healthLoading || performanceLoading) {
    return (
      <div className={`flex items-center justify-center h-64 ${
        isDark ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen p-6`}>
      {/* Header */}
      <div className={`shadow rounded-lg p-6 ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-2xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>System Status</h1>
            <p className={`${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>Monitor system health and performance</p>
          </div>
        </div>
      </div>

      {/* System Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className={`shadow rounded-lg p-6 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ServerIcon className="h-8 w-8 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className={`text-sm font-medium truncate ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>Overall Status</dt>
                <dd className={`text-lg font-medium ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  {systemStatus?.data?.overall_status || 'Unknown'}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className={`shadow rounded-lg p-6 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className={`text-sm font-medium truncate ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>Uptime</dt>
                <dd className={`text-lg font-medium ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  {systemStatus?.data?.uptime || 'N/A'}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className={`shadow rounded-lg p-6 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ServerIcon className="h-8 w-8 text-blue-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className={`text-sm font-medium truncate ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>Version</dt>
                <dd className={`text-lg font-medium ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  {systemStatus?.data?.version || 'N/A'}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Service Status */}
      <div className={`shadow rounded-lg ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className={`px-6 py-4 border-b ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <h2 className={`text-lg font-medium ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}>Service Status</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {systemHealth?.data?.services?.map((service: any, index: number) => (
              <div key={index} className={`flex items-center justify-between p-4 rounded-lg ${
                isDark ? 'bg-gray-700 border border-gray-600' : 'bg-gray-50'
              }`}>
                <div className="flex items-center">
                  {getStatusIcon(service.status)}
                  <div className="ml-3">
                    <div className={`text-sm font-medium ${
                      isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}>{service.name}</div>
                    <div className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>{service.description}</div>
                  </div>
                </div>
                <div className={`text-sm font-medium ${getStatusColor(service.status)}`}>
                  {service.status}
                </div>
              </div>
            )) || (
              <div className={`text-center py-8 ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                No service status information available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className={`shadow rounded-lg ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className={`px-6 py-4 border-b ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <h2 className={`text-lg font-medium ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}>Performance Metrics</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {systemPerformance?.data?.cpu_usage ? `${systemPerformance.data.cpu_usage}%` : 'N/A'}
              </div>
              <div className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>CPU Usage</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {systemPerformance?.data?.memory_usage ? `${systemPerformance.data.memory_usage}%` : 'N/A'}
              </div>
              <div className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>Memory Usage</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {systemPerformance?.data?.disk_usage ? `${systemPerformance.data.disk_usage}%` : 'N/A'}
              </div>
              <div className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>Disk Usage</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {systemPerformance?.data?.response_time ? `${systemPerformance.data.response_time}ms` : 'N/A'}
              </div>
              <div className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>Response Time</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Events */}
      <div className={`shadow rounded-lg ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className={`px-6 py-4 border-b ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <h2 className={`text-lg font-medium ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}>Recent Events</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {systemStatus?.data?.recent_events?.map((event: any, index: number) => (
              <div key={index} className={`flex items-start space-x-3 p-3 rounded-lg ${
                isDark ? 'bg-gray-700 border border-gray-600' : 'bg-gray-50'
              }`}>
                <div className="flex-shrink-0">
                  {getStatusIcon(event.severity)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>{event.title}</p>
                  <p className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>{event.description}</p>
                  <p className={`text-xs ${
                    isDark ? 'text-gray-500' : 'text-gray-400'
                  }`}>{new Date(event.timestamp).toLocaleString()}</p>
                </div>
              </div>
            )) || (
              <div className={`text-center py-8 ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                No recent events
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemPage;

import React from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetChurchDetailsQuery } from '../store/services/api';
import { RootState } from '../store';
import {
  BuildingOfficeIcon,
  UserIcon,
  CurrencyDollarIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const ChurchDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const churchId = parseInt(id || '0');
  
  // Get authentication state
  const { token, isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // Skip query if churchId is invalid
  const { data: churchResponse, isLoading, error } = useGetChurchDetailsQuery(
    { id: churchId },
    { skip: !churchId || churchId <= 0 }
  );

  const church = churchResponse?.data?.church || {};
  const admin = churchResponse?.data?.admin || {};
  const stats = churchResponse?.data?.stats || {};

  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('Auth State:', { token: !!token, isAuthenticated, user: !!user });
    console.log('Church Details Response:', churchResponse);
    console.log('Loading:', isLoading);
    console.log('Error:', error);
    console.log('Church ID:', churchId);
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };




  // Check for invalid churchId
  if (!churchId || churchId <= 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Invalid church ID. Please check the URL.</div>
      </div>
    );
  }

  // Check if user is authenticated
  if (!isAuthenticated || !token) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500 dark:text-red-400">Please log in to view church details.</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">Loading church details...</div>
      </div>
    );
  }

  if (error) {
    console.error('Church details error:', error);
    
    let errorMessage = 'Unknown error';
    if (error && 'status' in error) {
      if (error.status === 401) {
        errorMessage = 'Authentication required. Please log in.';
      } else if (error.status === 403) {
        errorMessage = 'Access denied. You do not have permission to view this church.';
      } else if (error.status === 404) {
        errorMessage = 'Church not found.';
      } else if (error.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (error.status === 'FETCH_ERROR') {
        errorMessage = 'Network error. Please check your connection.';
      }
    }
    
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="text-red-500 dark:text-red-400 text-center mb-4">
          {errorMessage}
        </div>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-blue-500 dark:bg-blue-600 text-white rounded hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!church || !church.id) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">Church not found.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <BuildingOfficeIcon className="h-12 w-12 text-gray-400 dark:text-gray-500 mr-4" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{church.name || 'Unknown Church'}</h1>
              <p className="text-gray-600 dark:text-gray-400">Church ID: {church.id || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-900 dark:text-gray-100">{church.status}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{church.kyc_status}</div>
          </div>
        </div>
      </div>

      {/* Church Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Church Information</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Church Name</label>
              <p className="text-sm text-gray-900 dark:text-gray-100">{church.name || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</label>
              <p className="text-sm text-gray-900 dark:text-gray-100">{church.email || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</label>
              <p className="text-sm text-gray-900 dark:text-gray-100">{church.phone || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Address</label>
              <p className="text-sm text-gray-900 dark:text-gray-100">
                {church.address && church.city && church.state && church.zip_code
                  ? `${church.address}, ${church.city}, ${church.state} ${church.zip_code}`
                  : church.address || 'N/A'}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Website</label>
              <p className="text-sm text-gray-900 dark:text-gray-100">{church.website || 'N/A'}</p>
            </div>
          </div>
                </div>
                
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Analytics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <UserIcon className="h-8 w-8 text-blue-400 dark:text-blue-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {stats.member_count || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Members</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <CurrencyDollarIcon className="h-8 w-8 text-green-400 dark:text-green-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(stats.total_donations || 0)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <CurrencyDollarIcon className="h-8 w-8 text-purple-400 dark:text-purple-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {formatCurrency(stats.this_month_donations || 0)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">This Month</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <UserIcon className="h-8 w-8 text-yellow-400 dark:text-yellow-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {stats.active_donors || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Active Donors</div>
            </div>
          </div>
        </div>
                </div>

        {/* Admin Information */}
        {admin && Object.keys(admin).length > 0 && (
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Admin Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Admin Name</label>
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  {admin.first_name && admin.last_name 
                    ? `${admin.first_name} ${admin.last_name}` 
                    : 'N/A'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Admin Email</label>
                <p className="text-sm text-gray-900 dark:text-gray-100">{admin.email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Admin Phone</label>
                <p className="text-sm text-gray-900 dark:text-gray-100">{admin.phone || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}

        {/* KYC Information */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">KYC Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">KYC Status</label>
              <div className="mt-1 text-sm text-gray-900 dark:text-gray-100">{church.kyc_status}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Stripe Account ID</label>
              <p className="text-sm text-gray-900 dark:text-gray-100">{church.stripe_account_id || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Referral Code</label>
              <p className="text-sm text-gray-900 dark:text-gray-100">{church.referral_code || 'N/A'}</p>
            </div>
          </div>
        </div>

      {/* Registration Information */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Registration Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Registration Date</label>
            <p className="text-sm text-gray-900 dark:text-gray-100">
              {church.created_at ? formatDate(church.created_at) : 'N/A'}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Updated</label>
            <p className="text-sm text-gray-900 dark:text-gray-100">
              {church.updated_at ? formatDate(church.updated_at) : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChurchDetailsPage;

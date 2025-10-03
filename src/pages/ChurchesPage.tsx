import React, { useState, useEffect } from 'react';
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import Card from '../components/design-system/Card';
import Button from '../components/design-system/Button';
import Input from '../components/design-system/Input';
import DataTable from '../components/design-system/DataTable';
import ChurchActionsDropdown from '../components/common/ChurchActionsDropdown';
import { Church } from '../store/slices/churches/enhancedChurchesSlice';
import { 
  useSearchChurchesMutation,
  useUpdateChurchStatusMutation,
  useApproveChurchKYCMutation,
  useRejectChurchKYCMutation,
  useTriggerChurchPayoutMutation
} from '../store/services/api';

// Using Church interface from Redux slice

const ChurchesPage: React.FC = () => {
  const [searchChurchesMutation, { data: searchResponse, isLoading: searchLoading, error: searchError }] = useSearchChurchesMutation();
  const [updateChurchStatus] = useUpdateChurchStatusMutation();
  const [approveChurchKYC] = useApproveChurchKYCMutation();
  const [rejectChurchKYC] = useRejectChurchKYCMutation();
  const [triggerChurchPayout] = useTriggerChurchPayoutMutation();
  
  // Local state for churches data
  const [churches, setChurches] = useState<Church[]>([]);
  const [selectedChurches, setSelectedChurches] = useState<number[]>([]);
  const [searchParams, setSearchParams] = useState({
    page: 1,
    limit: 20,
    sort_by: 'created_at',
    sort_order: 'desc',
  });
  
  // Notification state
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    show: boolean;
  }>({
    type: 'info',
    message: '',
    show: false
  });
  
  // Use real data from Redux store
  const displayChurches = churches;
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [kycStatusFilter, setKycStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Load initial data
  useEffect(() => {
    searchChurchesMutation(searchParams);
  }, [searchParams]);

  // Update churches when search response changes
  useEffect(() => {
    if (searchResponse?.data?.churches) {
      setChurches(searchResponse.data.churches);
    }
  }, [searchResponse]);

  // Update search params when filters change (but avoid infinite loop)
  useEffect(() => {
    const newParams = {
      ...searchParams,
      search_term: searchTerm || undefined,
      status_filter: statusFilter !== 'all' ? statusFilter : undefined,
      kyc_status_filter: kycStatusFilter !== 'all' ? kycStatusFilter : undefined,
    };
    
    // Only update if params actually changed
    const hasChanged = Object.keys(newParams).some(key => 
      newParams[key as keyof typeof newParams] !== searchParams[key as keyof typeof searchParams]
    );
    
    if (hasChanged) {
      setSearchParams(newParams);
    }
  }, [searchTerm, statusFilter, kycStatusFilter, searchParams]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message, show: true });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 5000);
  };

  const handleBulkAction = (action: string) => {
    if (selectedChurches.length === 0) {
      // Show proper error notification instead of alert
      // Show error in UI instead of alert
      console.error('Please select churches to perform bulk action');
      return;
    }

    // TODO: Implement bulk action API call
    console.log('Bulk action:', action, 'on churches:', selectedChurches);
    alert(`Bulk ${action} action will be performed on ${selectedChurches.length} churches`);
  };

  const handleViewChurch = (churchId: number) => {
    // Navigate to church details page
    window.location.href = `/churches/${churchId}`;
  };

  const handleEditChurch = (churchId: number) => {
    // Navigate to church edit page
    window.location.href = `/churches/${churchId}/edit`;
  };

  const handleActivateChurch = async (churchId: number) => {
    try {
      await updateChurchStatus({ id: churchId, status: 'active' }).unwrap();
      showNotification('success', 'Church activated successfully');
      // Refresh the data
      searchChurchesMutation(searchParams);
    } catch (error) {
      showNotification('error', 'Failed to activate church');
      console.error('Error activating church:', error);
    }
  };

  const handleDeactivateChurch = async (churchId: number) => {
    try {
      await updateChurchStatus({ id: churchId, status: 'inactive' }).unwrap();
      showNotification('success', 'Church deactivated successfully');
      // Refresh the data
      searchChurchesMutation(searchParams);
    } catch (error) {
      showNotification('error', 'Failed to deactivate church');
      console.error('Error deactivating church:', error);
    }
  };

  const handleApproveKYC = async (churchId: number) => {
    try {
      await approveChurchKYC({ id: churchId, data: { notes: 'Approved via admin panel' } }).unwrap();
      showNotification('success', 'KYC approved successfully');
      // Refresh the data
      searchChurchesMutation(searchParams);
    } catch (error) {
      showNotification('error', 'Failed to approve KYC');
      console.error('Error approving KYC:', error);
    }
  };

  const handleRejectKYC = async (churchId: number) => {
    const reason = window.prompt('Please provide a reason for rejection:');
    if (!reason) return;
    
    try {
      await rejectChurchKYC({ id: churchId, data: { reason, notes: 'Rejected via admin panel' } }).unwrap();
      showNotification('success', 'KYC rejected successfully');
      // Refresh the data
      searchChurchesMutation(searchParams);
    } catch (error) {
      showNotification('error', 'Failed to reject KYC');
      console.error('Error rejecting KYC:', error);
    }
  };

  const handleViewKYC = (churchId: number) => {
    // Navigate to KYC documents page
    window.location.href = `/churches/${churchId}/kyc`;
  };

  const handleViewAnalytics = (churchId: number) => {
    // Navigate to church analytics page
    window.location.href = `/churches/${churchId}/analytics`;
  };

  const handleViewMembers = (churchId: number) => {
    // Navigate to church members page
    window.location.href = `/churches/${churchId}/members`;
  };

  const handleViewDonations = (churchId: number) => {
    // Navigate to church donations page
    window.location.href = `/churches/${churchId}/donations`;
  };

  const handleTriggerPayout = async (churchId: number) => {
    if (!window.confirm('Are you sure you want to trigger a payout for this church?')) return;
    
    try {
      await triggerChurchPayout({ church_id: churchId }).unwrap();
      showNotification('success', 'Payout triggered successfully');
    } catch (error) {
      showNotification('error', 'Failed to trigger payout');
      console.error('Error triggering payout:', error);
    }
  };

  const handleDeleteChurch = (churchId: number) => {
    const church = churches.find(c => c.id === churchId);
    if (!church) return;
    
    if (window.confirm(`Are you sure you want to delete "${church.name}"? This action cannot be undone.`)) {
      // TODO: Implement delete church API call
      showNotification('error', 'Delete functionality not yet implemented');
      console.log('Delete church:', churchId);
    }
  };


  const columns = [
    {
      key: 'name',
      title: 'Church Name',
      dataIndex: 'name' as keyof Church,
      render: (value: string, record: Church) => (
        <div 
          className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 -m-2 rounded"
          onClick={(e) => {
            e.stopPropagation();
            handleViewChurch(record.id);
          }}
        >
          <div className="font-medium text-gray-900 dark:text-gray-100">{value}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">{record.email}</div>
        </div>
      ),
      sortable: true,
    },
    {
      key: 'location',
      title: 'Location',
      render: (value: any, record: Church) => (
        <div>
          <div className="text-sm text-gray-900 dark:text-gray-100">
            {record.city || 'N/A'}, {record.state || 'N/A'}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{record.zip_code || 'N/A'}</div>
        </div>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (value: any, record: Church) => (
        <div className="space-y-1">
          <div className="text-sm text-gray-900 dark:text-gray-100">{record.status}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">{record.kyc_status}</div>
        </div>
      ),
    },
    {
      key: 'metrics',
      title: 'Performance',
      render: (value: any, record: Church) => (
        <div className="text-right">
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {formatCurrency(record.metrics?.total_revenue || record.stats?.total_donations || 0)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {record.metrics?.member_count || record.stats?.member_count || 0} members
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Score: {record.metrics?.performance_score || 0}/100
          </div>
        </div>
      ),
      sortable: true,
    },
    {
      key: 'admin',
      title: 'Admin',
      render: (value: any, record: Church) => (
        <div>
          <div className="text-sm text-gray-900 dark:text-gray-100">{record.admin?.name || 'N/A'}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{record.admin?.email || 'N/A'}</div>
        </div>
      ),
    },
    {
      key: 'created_at',
      title: 'Created',
      dataIndex: 'created_at' as keyof Church,
      render: (value: string) => value ? formatDate(value) : 'N/A',
      sortable: true,
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (value: any, record: Church) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<EyeIcon className="h-4 w-4" />}
            onClick={(e) => {
              e.stopPropagation();
              handleViewChurch(record.id);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<PencilIcon className="h-4 w-4" />}
            onClick={(e) => {
              e.stopPropagation();
              handleEditChurch(record.id);
            }}
          />
          <ChurchActionsDropdown
            churchId={record.id}
            churchName={record.name}
            status={record.status}
            kycStatus={record.kyc_status}
            isActive={record.is_active}
            onView={handleViewChurch}
            onEdit={handleEditChurch}
            onActivate={handleActivateChurch}
            onDeactivate={handleDeactivateChurch}
            onApproveKYC={handleApproveKYC}
            onRejectKYC={handleRejectKYC}
            onViewKYC={handleViewKYC}
            onViewAnalytics={handleViewAnalytics}
            onViewMembers={handleViewMembers}
            onViewDonations={handleViewDonations}
            onTriggerPayout={handleTriggerPayout}
            onDelete={handleDeleteChurch}
          />
        </div>
      ),
    },
  ];

  const pagination = searchResponse?.data?.pagination ? {
    current: searchResponse.data.pagination.page,
    pageSize: searchResponse.data.pagination.limit,
    total: searchResponse.data.pagination.total,
    onChange: (page: number) => {
      setSearchParams({ ...searchParams, page });
    },
  } : undefined;

  const selection = {
    selectedRowKeys: displayChurches
      .map((church, index) => selectedChurches.includes(church.id) ? index.toString() : null)
      .filter(Boolean) as string[],
    onChange: (keys: string[]) => {
      // Convert string keys back to church IDs
      const churchIds = keys.map(key => {
        const index = parseInt(key);
        return displayChurches[index]?.id;
      }).filter(id => id !== undefined) as number[];
      setSelectedChurches(churchIds);
    },
  };

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 ${
          notification.type === 'success' ? 'border-green-200 dark:border-green-800' :
          notification.type === 'error' ? 'border-red-200 dark:border-red-800' :
          'border-blue-200 dark:border-blue-800'
        }`}>
          <div className="p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                {notification.type === 'success' && <CheckCircleIcon className="h-5 w-5 text-green-400" />}
                {notification.type === 'error' && <XCircleIcon className="h-5 w-5 text-red-400" />}
                {notification.type === 'info' && <ExclamationTriangleIcon className="h-5 w-5 text-blue-400" />}
              </div>
              <div className="ml-3 w-0 flex-1 pt-0.5">
                <p className={`text-sm font-medium ${
                  notification.type === 'success' ? 'text-green-800 dark:text-green-200' :
                  notification.type === 'error' ? 'text-red-800 dark:text-red-200' :
                  'text-blue-800 dark:text-blue-200'
                }`}>
                  {notification.message}
                </p>
              </div>
              <div className="ml-4 flex-shrink-0 flex">
                <button
                  className="bg-white dark:bg-gray-800 rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  onClick={() => setNotification(prev => ({ ...prev, show: false }))}
                >
                  <span className="sr-only">Close</span>
                  <XCircleIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Churches</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage and monitor church accounts</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="secondary"
            icon={<FunnelIcon className="h-4 w-4" />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters
          </Button>
          <Button
            variant="primary"
            icon={<PlusIcon className="h-4 w-4" />}
          >
            Add Church
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="flex-1">
            <Input
              placeholder="Search churches..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<MagnifyingGlassIcon className="h-4 w-4" />}
            />
          </div>
          <div className="flex items-center space-x-3 flex-wrap gap-2 sm:flex-nowrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 pr-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none min-w-[140px] select-arrow"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </select>
            <select
              value={kycStatusFilter}
              onChange={(e) => setKycStatusFilter(e.target.value)}
              className="px-3 py-2 pr-8 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none min-w-[160px] select-arrow"
            >
              <option value="all">All KYC Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="City"
                placeholder="Filter by city"
              />
              <Input
                label="State"
                placeholder="Filter by state"
              />
              <Input
                label="Revenue Range"
                placeholder="Min revenue"
              />
            </div>
          </div>
        )}
      </Card>

      {/* Bulk Actions */}
      {selectedChurches.length > 0 && (
        <Card variant="filled" className="border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-primary-900 dark:text-primary-100">
                {selectedChurches.length} churches selected
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="success"
                size="sm"
                icon={<CheckCircleIcon className="h-4 w-4" />}
                onClick={() => handleBulkAction('approve')}
              >
                Approve
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<XCircleIcon className="h-4 w-4" />}
                onClick={() => handleBulkAction('reject')}
              >
                Reject
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<CheckCircleIcon className="h-4 w-4" />}
                onClick={() => handleBulkAction('activate')}
              >
                Activate
              </Button>
              <Button
                variant="warning"
                size="sm"
                icon={<ExclamationTriangleIcon className="h-4 w-4" />}
                onClick={() => handleBulkAction('deactivate')}
              >
                Deactivate
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Error Alert */}
      {searchError && (
        <Card variant="outlined" className="border-error-200 dark:border-error-800 bg-error-50 dark:bg-error-900/20">
          <div className="flex items-center space-x-3">
            <ExclamationTriangleIcon className="h-5 w-5 text-error-600 dark:text-error-400" />
            <div>
              <h3 className="text-sm font-medium text-error-800 dark:text-error-200">Error</h3>
              <p className="text-sm text-error-700 dark:text-error-300">
                {searchError && 'data' in searchError ? String(searchError.data) : 'An error occurred while loading churches'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Churches Table */}
      <DataTable
        data={displayChurches}
        columns={columns}
        pagination={pagination}
        selection={selection}
        loading={searchLoading}
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {searchLoading ? '...' : (searchResponse?.data?.pagination?.total || 0)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Churches</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {searchLoading ? '...' : displayChurches.filter((c: Church) => c.is_active).length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Active Churches</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {searchLoading ? '...' : displayChurches.filter((c: Church) => c.kyc_status === 'pending').length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Pending KYC</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {searchLoading ? '...' : formatCurrency(displayChurches.reduce((sum: number, c: Church) => sum + (c.metrics?.total_revenue || c.stats?.total_donations || 0), 0))}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ChurchesPage;

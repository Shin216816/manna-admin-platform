import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetUsersQuery, useUpdateUserStatusMutation } from '../store/services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Pagination from '../components/common/Pagination';
import UserSearchFilters from '../components/common/UserSearchFilters';
import UserTableSkeleton from '../components/common/UserTableSkeleton';
import { useTheme } from '../contexts/ThemeContext';
import { 
  UserIcon, 
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CalendarIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  ShieldCheckIcon,
  PauseIcon,
  PlayIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';

interface UserFilters {
  role?: string;
  status?: string;
  verification?: string;
  donationRange?: {
    min: number;
    max: number;
  };
  dateRange?: {
    start: string;
    end: string;
  };
  churchId?: number;
}

type SortField = 'name' | 'email' | 'created_at' | 'last_login' | 'total_donations' | 'donation_count';
type SortDirection = 'asc' | 'desc';

const UsersPage: React.FC = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [filters, setFilters] = useState<UserFilters>({});
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1); // Reset to first page when searching
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const { data: usersResponse, isLoading, error } = useGetUsersQuery({
    page: currentPage,
    limit: itemsPerPage,
    search: searchTerm
  });

  const [updateUserStatus] = useUpdateUserStatusMutation();

  const users = usersResponse?.data?.users || [];
  const pagination = usersResponse?.data?.pagination;
  const total = pagination?.total || 0;

  // Apply client-side filtering and sorting
  const filteredAndSortedUsers = useMemo(() => {
    let filtered = [...users];

    // Apply filters
    if (filters.role) {
      filtered = filtered.filter(user => user.role === filters.role);
    }

    if (filters.status) {
      const isActive = filters.status === 'active';
      filtered = filtered.filter(user => user.is_active === isActive);
    }

    if (filters.verification) {
      filtered = filtered.filter(user => {
        switch (filters.verification) {
          case 'email_verified':
            return user.is_email_verified;
          case 'phone_verified':
            return user.is_phone_verified;
          case 'both_verified':
            return user.is_email_verified && user.is_phone_verified;
          case 'not_verified':
            return !user.is_email_verified && !user.is_phone_verified;
          default:
            return true;
        }
      });
    }

    if (filters.donationRange) {
      filtered = filtered.filter(user => {
        const totalDonations = user.stats?.total_donations || 0;
        const min = filters.donationRange?.min || 0;
        const max = filters.donationRange?.max || Infinity;
        return totalDonations >= min && totalDonations <= max;
      });
    }

    if (filters.dateRange?.start) {
      filtered = filtered.filter(user => {
        const userDate = new Date(user.created_at);
        const startDate = new Date(filters.dateRange!.start);
        return userDate >= startDate;
      });
    }

    if (filters.dateRange?.end) {
      filtered = filtered.filter(user => {
        const userDate = new Date(user.created_at);
        const endDate = new Date(filters.dateRange!.end);
        return userDate <= endDate;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'name':
          aValue = `${a.first_name} ${a.last_name}`.toLowerCase();
          bValue = `${b.first_name} ${b.last_name}`.toLowerCase();
          break;
        case 'email':
          aValue = a.email.toLowerCase();
          bValue = b.email.toLowerCase();
          break;
        case 'created_at':
          aValue = new Date(a.created_at);
          bValue = new Date(b.created_at);
          break;
        case 'last_login':
          aValue = a.last_login ? new Date(a.last_login) : new Date(0);
          bValue = b.last_login ? new Date(b.last_login) : new Date(0);
          break;
        case 'total_donations':
          aValue = a.stats?.total_donations || 0;
          bValue = b.stats?.total_donations || 0;
          break;
        case 'donation_count':
          aValue = a.stats?.donation_count || 0;
          bValue = b.stats?.donation_count || 0;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [users, filters, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleFiltersChange = (newFilters: UserFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const handleStatusToggle = async (userId: number, currentStatus: boolean) => {
    try {
      await updateUserStatus({ 
        id: userId, 
        status: currentStatus ? 'inactive' : 'active' 
      }).unwrap();
      // The query will automatically refetch due to cache invalidation
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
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



  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500 dark:text-red-400">Error loading users. Please try again.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Users Overview</h1>
            <p className="text-gray-600 dark:text-gray-400">Monitor user engagement, donation patterns, and account status</p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <UsersIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{total}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Users</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {filteredAndSortedUsers.filter((user: any) => user.is_active).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Donations</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {formatCurrency(filteredAndSortedUsers.reduce((sum: number, user: any) => sum + (user.stats?.total_donations || 0), 0))}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Donating Users</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {filteredAndSortedUsers.filter((user: any) => (user.stats?.total_donations || 0) > 0).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <UserSearchFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
        isDark={isDark}
      />

      {/* Users List */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">User Performance Overview</h2>
          {isLoading && (
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <LoadingSpinner size="sm" />
              <span className="ml-2">Loading users...</span>
            </div>
          )}
        </div>
        
        {isLoading ? (
          <UserTableSkeleton />
        ) : filteredAndSortedUsers.length === 0 ? (
          <div className="text-center py-12">
            <UserIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No users found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm || Object.keys(filters).length > 0 
                ? 'No users match your search criteria.' 
                : 'No users have been registered yet.'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('name')}
                      className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200"
                    >
                      <span>User Details</span>
                      {sortField === 'name' && (
                        sortDirection === 'asc' ? 
                          <ArrowUpIcon className="h-4 w-4" /> : 
                          <ArrowDownIcon className="h-4 w-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('email')}
                      className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200"
                    >
                      <span>Church & Contact</span>
                      {sortField === 'email' && (
                        sortDirection === 'asc' ? 
                          <ArrowUpIcon className="h-4 w-4" /> : 
                          <ArrowDownIcon className="h-4 w-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Account Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Verification
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('total_donations')}
                      className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200"
                    >
                      <span>Donation Metrics</span>
                      {sortField === 'total_donations' && (
                        sortDirection === 'asc' ? 
                          <ArrowUpIcon className="h-4 w-4" /> : 
                          <ArrowDownIcon className="h-4 w-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('last_login')}
                      className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200"
                    >
                      <span>Activity</span>
                      {sortField === 'last_login' && (
                        sortDirection === 'asc' ? 
                          <ArrowUpIcon className="h-4 w-4" /> : 
                          <ArrowDownIcon className="h-4 w-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredAndSortedUsers.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-12">
                          <UserIcon className="h-12 w-12 text-gray-400 dark:text-gray-500" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                          <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center mt-1">
                            <CalendarIcon className="w-3 h-3 mr-1" />
                            Joined {formatDate(user.created_at)}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="text-sm text-gray-900 dark:text-gray-100 flex items-center">
                          <BuildingOfficeIcon className="w-3 h-3 mr-1" />
                          {user.church_name || 'No Church'}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                          <PhoneIcon className="w-3 h-3 mr-1" />
                          {user.phone || 'No Phone'}
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user.is_active)}
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        {getVerificationBadge(user.is_email_verified, 'Email')}
                        {getVerificationBadge(user.is_phone_verified, 'Phone')}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {formatCurrency(user.stats?.total_donations || 0)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Total Donated</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {user.stats?.donation_count ? 
                            `${user.stats.donation_count} donations` : 
                            'No donations'
                          }
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="text-sm text-gray-900 dark:text-gray-100">
                          {user.last_login ? formatDate(user.last_login) : 'Never'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Last Login</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {user.last_login ? 'Recently active' : 'Inactive user'}
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="space-y-2">
                        <button
                          onClick={() => navigate(`/users/${user.id}`)}
                          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 flex items-center"
                        >
                          <EyeIcon className="w-4 h-4 mr-1" />
                          View Details
                        </button>
                        <button
                          onClick={() => navigate(`/users/${user.id}/analytics`)}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 flex items-center text-xs"
                        >
                          <ChartBarIcon className="w-4 h-4 mr-1" />
                          Analytics
                        </button>
                        <button
                          onClick={() => handleStatusToggle(user.id, user.is_active)}
                          className={`flex items-center text-xs ${
                            user.is_active 
                              ? 'text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300' 
                              : 'text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300'
                          }`}
                        >
                          {user.is_active ? (
                            <>
                              <PauseIcon className="w-4 h-4 mr-1" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <PlayIcon className="w-4 h-4 mr-1" />
                              Activate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={pagination?.pages || 1}
        totalItems={total}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        showItemsPerPage={true}
        showJumpToPage={true}
      />
    </div>
  );
};

export default UsersPage;

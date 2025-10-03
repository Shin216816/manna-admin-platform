import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  useGetKYCPendingQuery, 
  useGetKYCStatisticsQuery,
  useApproveKYCMutation, 
  useRejectKYCMutation,
  useRequestKYCAdditionalInfoMutation,
  useUpdateKYCNotesMutation,
  useGetKYCApplicationDetailsQuery,
  useApproveDocumentMutation,
  useRejectDocumentMutation,
  useAddDocumentNotesMutation
} from '../store/services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useTheme } from '../contexts/ThemeContext';
import { 
  DocumentTextIcon, 
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  UserIcon,
  BuildingOfficeIcon,
  FunnelIcon,
  ArrowPathIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  GlobeAltIcon,
  IdentificationIcon,
  DocumentIcon,
  CheckBadgeIcon,
  XMarkIcon,
  PlusIcon,
  MinusIcon,
} from '@heroicons/react/24/outline';

const KYCPage: React.FC = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(20);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedChurchId, setSelectedChurchId] = useState<number | null>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showRequestInfoModal, setShowRequestInfoModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showDocumentApprovalModal, setShowDocumentApprovalModal] = useState(false);
  const [showDocumentRejectionModal, setShowDocumentRejectionModal] = useState(false);
  const [showDocumentNotesModal, setShowDocumentNotesModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{type: string, name: string} | null>(null);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string>('');
  const [selectedDocumentName, setSelectedDocumentName] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [requestInfo, setRequestInfo] = useState('');
  const [requestNotes, setRequestNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [approvalNotes, setApprovalNotes] = useState('');
  const [documentNotes, setDocumentNotes] = useState('');
  const [documentRejectionReason, setDocumentRejectionReason] = useState('');
  const [documentApprovalNotes, setDocumentApprovalNotes] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Keyboard shortcut for search focus (Ctrl/Cmd + K)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Search by church name"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const queryParams = {
    page: currentPage,
    limit,
    status: selectedStatus === 'all' ? '' : selectedStatus,
    search: debouncedSearchQuery,
    sort_by: sortBy,
    sort_order: sortOrder
  };
  

  
  const { data: kycResponse, isLoading, error, refetch } = useGetKYCPendingQuery(queryParams);

  const { data: statisticsData } = useGetKYCStatisticsQuery();
  
  // Get detailed KYC application data when modal is open
  const { data: kycDetails, isLoading: detailsLoading, refetch: refetchDetails } = useGetKYCApplicationDetailsQuery(
    selectedChurchId || 0,
    { skip: !selectedChurchId }
  );

  const [approveKYC] = useApproveKYCMutation();
  const [rejectKYC] = useRejectKYCMutation();
  const [requestAdditionalInfo] = useRequestKYCAdditionalInfoMutation();
  const [updateNotes] = useUpdateKYCNotesMutation();
  const [approveDocument] = useApproveDocumentMutation();
  const [rejectDocument] = useRejectDocumentMutation();
  const [addDocumentNotes] = useAddDocumentNotesMutation();

  const kycApplications = kycResponse?.data?.churches || [];
  const pagination = kycResponse?.data?.pagination;
  const total = pagination?.total || 0;
  const statistics = statisticsData?.data;
  const churchDetails = kycDetails?.data;
  

  
  // Refetch data when status filter changes
  useEffect(() => {
    refetch();
  }, [selectedStatus, refetch]);

  // Debug logging for KYC details
  useEffect(() => {
    if (churchDetails) {
      // KYC Details loaded successfully
    }
  }, [churchDetails]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'pending':
      case 'pending_review':
      case 'under_review':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400">
            <ClockIcon className="w-3 h-3 mr-1" />
            Pending Review
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400">
            <XCircleIcon className="w-3 h-3 mr-1" />
            Rejected
          </span>
        );
      case 'needs_info':
      case 'needs_information':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-400">
            <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
            Needs Info
          </span>
        );
      case 'submitted':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400">
            <DocumentTextIcon className="w-3 h-3 mr-1" />
            Submitted
          </span>
        );
      case 'not_submitted':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
            <ClockIcon className="w-3 h-3 mr-1" />
            Not Submitted
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
            {status || 'Not Submitted'}
          </span>
        );
    }
  };

  const handleApprove = async (churchId: number) => {
    try {
      const result = await approveKYC({ 
        church_id: churchId, 
        notes: approvalNotes 
      }).unwrap();
      setShowApprovalModal(false);
      setApprovalNotes('');
      
      // Force immediate refetch of both queries
      await Promise.all([
        refetch(),
        selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
      ]);
      
      // Also add a delayed refetch as backup
      setTimeout(async () => {
        await Promise.all([
          refetch(),
          selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
        ]);
      }, 1000);
      
    } catch (error: any) {
      console.error('Failed to approve KYC application');
    }
  };

  const handleReject = async (churchId: number) => {
    if (rejectionReason.trim()) {
      try {
        await rejectKYC({ 
          church_id: churchId, 
          reason: rejectionReason 
        }).unwrap();
        setShowRejectModal(false);
        setRejectionReason('');
        
        // Force immediate refetch of both queries
        await Promise.all([
          refetch(),
          selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
        ]);
        
        // Also add a delayed refetch as backup
        setTimeout(async () => {
          await Promise.all([
            refetch(),
            selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
          ]);
        }, 1000);
        
      } catch (error: any) {
        console.error('Failed to reject KYC application');
      }
    } else {
      console.error('Please provide a rejection reason');
    }
  };

  const handleRequestInfo = async (churchId: number) => {
    if (requestInfo.trim()) {
      try {
        await requestAdditionalInfo({ 
          church_id: churchId, 
          required_info: requestInfo,
          notes: requestNotes 
        }).unwrap();
        setShowRequestInfoModal(false);
        setRequestInfo('');
        setRequestNotes('');
        
        // Force immediate refetch of both queries
        await Promise.all([
          refetch(),
          selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
        ]);
        
        // Also add a delayed refetch as backup
        setTimeout(async () => {
          await Promise.all([
            refetch(),
            selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
          ]);
        }, 1000);
        
      } catch (error: any) {
        console.error('Failed to request additional information');
      }
    } else {
      console.error('Please specify what information is required');
    }
  };

  const handleUpdateNotes = async (churchId: number) => {
    if (notes.trim()) {
      try {
        await updateNotes({ church_id: churchId, notes }).unwrap();
        setShowNotesModal(false);
        setNotes('');
        
        // Force immediate refetch of both queries
        await Promise.all([
          refetch(),
          selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
        ]);
        
        // Also add a delayed refetch as backup
        setTimeout(async () => {
          await Promise.all([
            refetch(),
            selectedChurchId === churchId ? refetchDetails() : Promise.resolve()
          ]);
        }, 1000);
        
      } catch (error: any) {
        console.error('Failed to update notes');
      }
    } else {
      console.error('Please enter notes');
    }
  };

  const handleApproveDocument = async (churchId: number, documentType: string, notes?: string) => {
    try {
      const result = await approveDocument({ 
        church_id: churchId, 
        document_type: documentType, 
        notes: notes || '' 
      }).unwrap();
      
      // Force immediate refetch of both queries
      refetch();
      if (selectedChurchId === churchId) {
        refetchDetails();
      }
      
      // Also add a delayed refetch as backup
      setTimeout(() => {
        refetch();
        if (selectedChurchId === churchId) {
          refetchDetails();
        }
      }, 1000);
      
    } catch (error: any) {
      console.error('Failed to approve document');
    }
  };

  const handleRejectDocument = async (churchId: number, documentType: string, reason: string, notes?: string) => {
    try {
      const result = await rejectDocument({ 
        church_id: churchId, 
        document_type: documentType, 
        reason, 
        notes: notes || '' 
      }).unwrap();
      
      // Force immediate refetch of both queries
      refetch();
      if (selectedChurchId === churchId) {
        refetchDetails();
      }
      
      // Also add a delayed refetch as backup
      setTimeout(() => {
        refetch();
        if (selectedChurchId === churchId) {
          refetchDetails();
        }
      }, 1000);
      
    } catch (error: any) {
      console.error('Failed to reject document');
    }
  };

  const handleAddDocumentNotes = async (churchId: number, documentType: string, notes: string) => {
    try {
      const result = await addDocumentNotes({ 
        church_id: churchId, 
        document_type: documentType, 
        notes 
      }).unwrap();
      
      // Force immediate refetch of both queries
      refetch();
      if (selectedChurchId === churchId) {
        refetchDetails();
      }
      
      // Also add a delayed refetch as backup
      setTimeout(() => {
        refetch();
        if (selectedChurchId === churchId) {
          refetchDetails();
        }
      }, 1000);
      
    } catch (error: any) {
      console.error('Failed to add document notes');
    }
  };

  const handleViewDocument = (docType: string, url: string) => {
    if (url && typeof url === 'string') {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';
      let fullUrl;
      
      if (url.startsWith('http://') || url.startsWith('https://')) {
        fullUrl = url;
      } else if (url.startsWith('/uploads/')) {
        fullUrl = `${baseUrl}${url}`;
      } else {
        fullUrl = `${baseUrl}/uploads/${url}`;
      }
      
      setSelectedDocumentUrl(fullUrl);
      setSelectedDocumentName(docType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));
      setShowDocumentViewer(true);
    } else {
      console.error('Invalid document URL');
    }
  };


  const openDetailsModal = (churchId: number) => {
    setSelectedChurchId(churchId);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedChurchId(null);
  };

  const getDocumentStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">Approved</span>;
      case 'rejected':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400">Rejected</span>;
      case 'pending_review':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400">Pending Review</span>;
      case 'pending':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400">Pending Review</span>;
      case 'unknown':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">Unknown</span>;
      default:
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">Not Uploaded</span>;
    }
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
        <div className="text-red-500 dark:text-red-400">Error loading KYC applications. Please try again.</div>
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
            }`}>KYC Applications Management</h1>
            <p className={`mt-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>Comprehensive review and management of church KYC applications</p>
          </div>
        </div>
      </div>

      {/* Enhanced Statistics Dashboard */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                    <ClipboardDocumentListIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Applications</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statistics.total_applications}</p>
                  </div>
                </div>
              </div>

          <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <ClockIcon className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Review</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statistics.pending_count}</p>
              </div>
            </div>
          </div>

          <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Approved</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statistics.approved_count}</p>
              </div>
            </div>
          </div>

          <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            <div className="flex items-center">
              <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                <XCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Rejected</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statistics.rejected_count || 0}</p>
              </div>
            </div>
          </div>

          <div className={`shadow rounded-lg p-6 transition-colors duration-200 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <InformationCircleIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Needs Info</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statistics.needs_info_count || 0}</p>
              </div>
            </div>
          </div>
            </div>
          )}

      {/* KYC Applications List */}
      <div className={`shadow rounded-lg transition-colors duration-200 ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        <div className={`px-4 sm:px-6 py-4 border-b ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0">
            <div className="flex-1">
              <h2 className={`text-lg font-medium ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>KYC Applications ({total})</h2>
              <p className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Comprehensive KYC management and review
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <div className={`text-sm font-medium ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Filter Status
              </div>
              <div className="flex space-x-2">
                <select
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-gray-100 hover:bg-gray-600'
                      : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="under_review">Under Review</option>
                </select>
                <button
                  onClick={() => refetch()}
                  className={`inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium transition-colors duration-200 ${
                    isDark
                      ? 'border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600'
                      : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  <ArrowPathIcon className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters Section */}
        <div className={`px-4 sm:px-6 py-4 border-b ${
          isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
        }`}>
          <div className="flex flex-col space-y-4">
            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>
                  <input
                    type="text"
                    placeholder="Search by church name, email, EIN... (Ctrl+K)"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1); // Reset to first page when searching
                    }}
                    className={`block w-full pl-10 pr-10 py-2 border rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      isDark ? 'border-gray-600' : 'border-gray-300'
                    }`}
                  />
                  {/* Search Loading Indicator */}
                  {searchQuery !== debouncedSearchQuery && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 dark:border-blue-400"></div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`inline-flex items-center justify-center px-4 py-2 border rounded-md text-sm font-medium transition-colors duration-200 ${
                    showFilters
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700'
                      : isDark
                      ? 'border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600'
                      : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  <FunnelIcon className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Filters</span>
                  <span className="sm:hidden">Filter</span>
                </button>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStatus('all');
                    setSortBy('created_at');
                    setSortOrder('desc');
                    setCurrentPage(1);
                  }}
                  className={`inline-flex items-center justify-center px-4 py-2 border rounded-md text-sm font-medium transition-colors duration-200 ${
                    isDark
                      ? 'border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600'
                      : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  <ArrowPathIcon className="w-4 h-4 mr-2" />
                  Reset
                </button>
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className={`p-4 rounded-lg border ${
                isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Status Filter */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Status
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => {
                        setSelectedStatus(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`block w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark
                          ? 'bg-gray-600 border-gray-500 text-gray-100'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending Review</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="under_review">Under Review</option>
                    </select>
              </div>

                  {/* Sort By */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                      className={`block w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark
                          ? 'bg-gray-600 border-gray-500 text-gray-100'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="created_at">Created Date</option>
                      <option value="name">Church Name</option>
                      <option value="email">Email</option>
                      <option value="kyc_status">KYC Status</option>
                      <option value="updated_at">Last Updated</option>
                    </select>
            </div>

                  {/* Sort Order */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Order
                    </label>
                    <select
                      value={sortOrder}
                      onChange={(e) => {
                        setSortOrder(e.target.value as 'asc' | 'desc');
                        setCurrentPage(1);
                      }}
                      className={`block w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        isDark
                          ? 'bg-gray-600 border-gray-500 text-gray-100'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="desc">Newest First</option>
                      <option value="asc">Oldest First</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search Results Summary */}
        {(searchQuery || selectedStatus !== 'all' || sortBy !== 'created_at' || sortOrder !== 'desc') && (
          <div className={`px-6 py-3 border-b ${
            isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-sm font-medium ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Active Filters:
              </span>
              
              {searchQuery && (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  isDark 
                    ? 'bg-blue-900/20 text-blue-400 border border-blue-700' 
                    : 'bg-blue-100 text-blue-800 border border-blue-200'
                }`}>
                  Search: "{searchQuery}"
                  <button
                    onClick={() => setSearchQuery('')}
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-blue-200 dark:hover:bg-blue-800"
                  >
                    <XMarkIcon className="w-3 h-3" />
                  </button>
                </span>
              )}
              
              {selectedStatus !== 'all' && (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  isDark 
                    ? 'bg-green-900/20 text-green-400 border border-green-700' 
                    : 'bg-green-100 text-green-800 border border-green-200'
                }`}>
                  Status: {selectedStatus.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  <button
                    onClick={() => setSelectedStatus('all')}
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-green-200 dark:hover:bg-green-800"
                  >
                    <XMarkIcon className="w-3 h-3" />
                  </button>
                </span>
              )}
              
              {sortBy !== 'created_at' && (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  isDark 
                    ? 'bg-purple-900/20 text-purple-400 border border-purple-700' 
                    : 'bg-purple-100 text-purple-800 border border-purple-200'
                }`}>
                  Sort: {sortBy.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} ({sortOrder})
                  <button
                    onClick={() => {
                      setSortBy('created_at');
                      setSortOrder('desc');
                    }}
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-purple-200 dark:hover:bg-purple-800"
                  >
                    <XMarkIcon className="w-3 h-3" />
                  </button>
                </span>
              )}
              
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedStatus('all');
                  setSortBy('created_at');
                  setSortOrder('desc');
                  setCurrentPage(1);
                }}
                className={`text-xs font-medium ${
                  isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Clear all filters
              </button>
            </div>
          </div>
        )}
            
        {/* KYC Data Overview */}
        {kycApplications.length > 0 && (
          <div className={`px-6 py-4 border-b ${
            isDark ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Document Status Overview */}
              <div className={`p-4 rounded-lg ${
                isDark ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <h4 className={`text-sm font-medium ${
                  isDark ? 'text-gray-200' : 'text-gray-900'
                }`}>Document Status</h4>
                <div className="mt-2 space-y-1">
                  {['articles_of_incorporation', 'tax_exempt_letter', 'bank_statement', 'board_resolution'].map(docType => {
                    const uploadedCount = kycApplications.filter((app: any) => 
                      app.documents && app.documents[docType] && app.documents[docType].uploaded
                    ).length;
                    const totalCount = kycApplications.length;
                    const percentage = totalCount > 0 ? Math.round((uploadedCount / totalCount) * 100) : 0;
                    
                    return (
                      <div key={docType} className="flex justify-between items-center text-xs">
                        <span className={`${
                          isDark ? 'text-gray-300' : 'text-gray-600'
                        }`}>
                          {docType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                        <span className={`${
                          percentage === 100 ? 'text-green-600 dark:text-green-400' : 
                          percentage >= 50 ? 'text-yellow-600 dark:text-yellow-400' : 
                          'text-red-600 dark:text-red-400'
                        }`}>
                          {uploadedCount}/{totalCount} ({percentage}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Compliance Overview */}
              <div className={`p-4 rounded-lg ${
                isDark ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <h4 className={`text-sm font-medium ${
                  isDark ? 'text-gray-200' : 'text-gray-900'
                }`}>Compliance Status</h4>
                <div className="mt-2 space-y-1">
                  {['tax_exempt', 'anti_terrorism', 'legitimate_entity', 'consent_checks'].map(attestation => {
                    const completedCount = kycApplications.filter((app: any) => 
                      app.attestations && app.attestations[attestation]
                    ).length;
                    const totalCount = kycApplications.length;
                    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
                    
                    return (
                      <div key={attestation} className="flex justify-between items-center text-xs">
                        <span className={`${
                          isDark ? 'text-gray-300' : 'text-gray-600'
                        }`}>
                          {attestation.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                        <span className={`${
                          percentage === 100 ? 'text-green-600 dark:text-green-400' : 
                          percentage >= 50 ? 'text-yellow-600 dark:text-yellow-400' : 
                          'text-red-600 dark:text-red-400'
                        }`}>
                          {completedCount}/{totalCount} ({percentage}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Beneficial Owners Overview */}
              <div className={`p-4 rounded-lg ${
                isDark ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <h4 className={`text-sm font-medium ${
                  isDark ? 'text-gray-200' : 'text-gray-900'
                }`}>Beneficial Owners</h4>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className={`${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}>Total Owners</span>
                    <span className={`${
                      isDark ? 'text-gray-200' : 'text-gray-900'
                    }`}>
                      {kycApplications.reduce((total: number, app: any) => 
                        total + (app.beneficial_owners ? app.beneficial_owners.length : 0), 0
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className={`${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}>Churches with Owners</span>
                    <span className={`${
                      isDark ? 'text-gray-200' : 'text-gray-900'
                    }`}>
                      {kycApplications.filter((app: any) => 
                        app.beneficial_owners && app.beneficial_owners.length > 0
                      ).length}/{kycApplications.length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className={`${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}>Primary Owners</span>
                    <span className={`${
                      isDark ? 'text-gray-200' : 'text-gray-900'
                    }`}>
                      {kycApplications.reduce((total: number, app: any) => 
                        total + (app.beneficial_owners ? 
                          app.beneficial_owners.filter((owner: any) => owner.is_primary).length : 0
                        ), 0
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {kycApplications.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
            <h3 className={`mt-2 text-sm font-medium ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>No KYC applications found</h3>
            <p className={`mt-1 text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              No KYC applications match the current filters.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card Layout - Hidden on larger screens */}
            <div className="block lg:hidden space-y-4">
              {kycApplications.map((application: any) => (
                <div key={application.id} className={`rounded-lg border p-4 ${
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <BuildingOfficeIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate max-w-[200px]">
                          {application.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {application.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      {getStatusBadge(application.kyc_status || application.kyc_state)}
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {application.created_at ? formatDate(application.created_at) : 'N/A'}
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="space-y-2 text-xs">
                    {application.phone && (
                      <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <PhoneIcon className="w-3 h-3 mr-2" />
                        {application.phone}
                      </div>
                    )}
                    {application.ein && (
                      <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <IdentificationIcon className="w-3 h-3 mr-2" />
                        EIN: {application.ein}
                      </div>
                    )}
                    
                    {/* Documents Status */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-600">
                      <span className="text-gray-500 dark:text-gray-400">Documents:</span>
                      <div className="flex space-x-1">
                        {application.documents ? Object.entries(application.documents).slice(0, 3).map(([docType, docInfo]: [string, any]) => {
                          const isUploaded = typeof docInfo === 'string' ? !!docInfo : docInfo?.uploaded;
                          return (
                            <div key={docType} className={`w-2 h-2 rounded-full ${
                              isUploaded ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                            }`} title={docType.replace(/_/g, ' ')} />
                          );
                        }) : null}
                        {application.documents && Object.keys(application.documents).length > 3 && (
                          <span className="text-xs text-gray-400">+{Object.keys(application.documents).length - 3}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex justify-end space-x-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                    <button
                      onClick={() => openDetailsModal(application.id)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/30"
                    >
                      <MagnifyingGlassIcon className="w-3 h-3 mr-1" />
                      Review
                    </button>
                    {application.kyc_status === 'pending' && (
                      <button
                        onClick={() => {
                          setSelectedChurchId(application.id);
                          setApprovalNotes('');
                          setShowApprovalModal(true);
                        }}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/30"
                      >
                        <CheckCircleIcon className="w-3 h-3 mr-1" />
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table Layout - Hidden on mobile */}
            <div className="hidden lg:block overflow-x-auto">
            <table className={`min-w-full divide-y ${
              isDark ? 'divide-gray-700' : 'divide-gray-200'
            }`}>
              <thead className={`${
                isDark ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <tr>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Church Information
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Admin Contact
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    KYC Details
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Documents
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Compliance
                  </th>
                  <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                    isDark ? 'text-gray-300' : 'text-gray-500'
                  }`}>
                    Timeline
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
                {kycApplications.map((application: any) => (
                  <tr key={application.id} className={`${
                    isDark 
                      ? 'hover:bg-gray-700' 
                      : 'hover:bg-gray-50'
                  }`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <BuildingOfficeIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{application.name}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                                <EnvelopeIcon className="w-3 h-3 mr-1" />
                                {application.email}
                              </div>
                              {application.phone && (
                                <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                                  <PhoneIcon className="w-3 h-3 mr-1" />
                                  {application.phone}
                                </div>
                              )}
                              {application.ein && (
                                <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                                  <IdentificationIcon className="w-3 h-3 mr-1" />
                                  EIN: {application.ein}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8">
                              <UserIcon className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                            </div>
                            <div className="ml-3">
                              <div className="text-sm text-gray-900 dark:text-gray-100">{application.admin?.name || 'N/A'}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{application.admin?.email || 'N/A'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            {getStatusBadge(application.kyc_status || application.kyc_state)}
                            {application.validation && (
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                Completeness: {application.validation.completeness_percentage}%
                              </div>
                            )}
                            {application.beneficial_owners && application.beneficial_owners.length > 0 && (
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                Owners: {application.beneficial_owners.length}
                              </div>
                            )}
                            {application.stripe_account_id && (
                              <div className="text-xs text-green-600 dark:text-green-400">
                                Stripe: {application.charges_enabled ? 'Active' : 'Pending'}
                              </div>
                            )}
                            {application.legal_name && (
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                Legal: {application.legal_name}
                              </div>
                            )}
                            {application.primary_purpose && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-32" title={application.primary_purpose}>
                                Purpose: {application.primary_purpose.substring(0, 30)}...
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {application.documents && (
                              <>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  Uploaded: {Object.values(application.documents).filter((doc: any) => doc.uploaded).length}/{Object.keys(application.documents).length}
                                </div>
                                <div className="space-y-1">
                                  {Object.entries(application.documents).map(([docType, doc]: [string, any]) => (
                                    <div key={docType} className="flex items-center text-xs">
                                      <div className={`w-2 h-2 rounded-full mr-2 ${
                                        doc.uploaded 
                                          ? 'bg-green-500' 
                                          : 'bg-gray-300 dark:bg-gray-600'
                                      }`}></div>
                                      <span className={`${
                                        doc.uploaded 
                                          ? 'text-green-600 dark:text-green-400' 
                                          : 'text-gray-500 dark:text-gray-400'
                                      }`}>
                                        {docType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {application.attestations && (
                              <>
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                  Attestations: {Object.values(application.attestations).filter(Boolean).length}/{Object.keys(application.attestations).length}
                                </div>
                                <div className="space-y-1">
                                  {Object.entries(application.attestations).map(([attestation, value]: [string, any]) => (
                                    <div key={attestation} className="flex items-center text-xs">
                                      <div className={`w-2 h-2 rounded-full mr-2 ${
                                        value 
                                          ? 'bg-green-500' 
                                          : 'bg-red-500'
                                      }`}></div>
                                      <span className={`${
                                        value 
                                          ? 'text-green-600 dark:text-green-400' 
                                          : 'text-red-600 dark:text-red-400'
                                      }`}>
                                        {attestation.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          <div className="space-y-1">
                            <div>Created: {application.created_at ? formatDate(application.created_at) : 'N/A'}</div>
                            {application.kyc_submitted_at && (
                              <div>KYC Submitted: {formatDate(application.kyc_submitted_at)}</div>
                            )}
                            {application.kyc_approved_at && (
                              <div className="text-green-600 dark:text-green-400">Approved: {formatDate(application.kyc_approved_at)}</div>
                            )}
                            {application.kyc_rejected_at && (
                              <div className="text-red-600 dark:text-red-400">Rejected: {formatDate(application.kyc_rejected_at)}</div>
                            )}
                            <div>Updated: {application.updated_at ? formatDate(application.updated_at) : 'N/A'}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => openDetailsModal(application.id)}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                              <MagnifyingGlassIcon className="w-3 h-3 mr-1" />
                              Full Review
                            </button>
                            <button
                              onClick={() => {
                                setSelectedChurchId(application.id);
                                setShowNotesModal(true);
                              }}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-purple-700 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20 hover:bg-purple-200 dark:hover:bg-purple-900/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                            >
                              <ChatBubbleLeftRightIcon className="w-3 h-3 mr-1" />
                              Notes
                            </button>
                            
                            {/* Show action buttons based on KYC status */}
                            {(application.kyc_status === 'pending' || application.kyc_status === 'needs_info' || application.kyc_status === 'submitted' || application.kyc_state === 'pending') && (
                              <>
                                <button
                                  onClick={() => {
                                    setSelectedChurchId(application.id);
                                    setApprovalNotes('');
                                    setShowApprovalModal(true);
                                  }}
                                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                  <CheckCircleIcon className="w-3 h-3 mr-1" />
                                  Approve
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedChurchId(application.id);
                                    setShowRejectModal(true);
                                  }}
                                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/20 hover:bg-red-200 dark:hover:bg-red-900/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                >
                                  <XCircleIcon className="w-3 h-3 mr-1" />
                                  Reject
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedChurchId(application.id);
                                    setShowRequestInfoModal(true);
                                  }}
                                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-orange-700 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20 hover:bg-orange-200 dark:hover:bg-orange-900/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                                >
                                  <InformationCircleIcon className="w-3 h-3 mr-1" />
                                  Request Info
                                </button>
                              </>
                            )}
                            
                            {/* Show status-specific actions for approved/rejected applications */}
                            {(application.kyc_status === 'approved' || application.kyc_state === 'approved') && (
                              <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">
                                <CheckCircleIcon className="w-3 h-3 mr-1" />
                                KYC Approved
                              </div>
                            )}
                            
                            {(application.kyc_status === 'rejected' || application.kyc_state === 'rejected') && (
                              <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400">
                                <XCircleIcon className="w-3 h-3 mr-1" />
                                KYC Rejected
                              </div>
                            )}
                          </div>
                        </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Enhanced Pagination */}
      {pagination && (
        <div className={`shadow rounded-lg px-4 sm:px-6 py-4 transition-colors duration-200 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
            {/* Results Info */}
            <div className={`text-sm text-center sm:text-left ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {total > 0 ? (
                <>
                  <span className="hidden sm:inline">
                    Showing <span className="font-medium">{((currentPage - 1) * limit) + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(currentPage * limit, total)}</span> of{' '}
                    <span className="font-medium">{total}</span> results
                  </span>
                  <span className="sm:hidden">
                    Page {currentPage} of {pagination.total_pages} ({total} total)
                  </span>
                </>
              ) : (
                <>
                  No results found
                  {pagination.total_pages > 1 && (
                    <span className="ml-2 text-gray-500 dark:text-gray-400">
                      (Page {currentPage} of {pagination.total_pages})
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Pagination Controls and Items Per Page */}
            <div className="flex items-center space-x-4">
              {/* Pagination Controls */}
              {pagination.total_pages > 1 && (
                <div className="flex items-center space-x-1">
                  {/* Previous Button */}
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                    className={`relative inline-flex items-center px-2 sm:px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                      currentPage === 1
                        ? isDark
                          ? 'text-gray-500 bg-gray-700 border border-gray-600'
                          : 'text-gray-400 bg-gray-100 border border-gray-200'
                        : isDark
                        ? 'text-gray-300 bg-gray-700 border border-gray-600 hover:bg-gray-600'
                        : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <svg className="w-4 h-4 sm:mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                {/* Page Numbers */}
                <div className="flex space-x-1">
                {/* First Page - Hidden on mobile */}
                {currentPage > 3 && (
                  <>
                    <button
                      onClick={() => setCurrentPage(1)}
                      className={`hidden sm:inline-flex relative items-center px-2 sm:px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                  isDark 
                          ? 'text-gray-300 bg-gray-700 border border-gray-600 hover:bg-gray-600'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                }`}
              >
                      1
              </button>
                    {currentPage > 4 && (
                      <span className={`hidden sm:inline-flex relative items-center px-2 sm:px-3 py-2 text-sm font-medium ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        ...
                      </span>
                    )}
                  </>
                )}

                {/* Page Numbers Around Current Page */}
                {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                  let pageNum: number;
                  if (pagination.total_pages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= pagination.total_pages - 2) {
                    pageNum = pagination.total_pages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  if (pageNum < 1 || pageNum > pagination.total_pages) return null;

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`relative inline-flex items-center px-2 sm:px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                        pageNum === currentPage
                          ? 'text-white bg-blue-600 border border-blue-600'
                          : isDark
                          ? 'text-gray-300 bg-gray-700 border border-gray-600 hover:bg-gray-600'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                {/* Last Page - Hidden on mobile */}
                {currentPage < pagination.total_pages - 2 && (
                  <>
                    {currentPage < pagination.total_pages - 3 && (
                      <span className={`hidden sm:inline-flex relative items-center px-2 sm:px-3 py-2 text-sm font-medium ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        ...
                      </span>
                    )}
                    <button
                      onClick={() => setCurrentPage(pagination.total_pages)}
                      className={`hidden sm:inline-flex relative items-center px-2 sm:px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                        isDark
                          ? 'text-gray-300 bg-gray-700 border border-gray-600 hover:bg-gray-600'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pagination.total_pages}
                    </button>
                  </>
                )}
              </div>

              {/* Next Button */}
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === pagination.total_pages}
                className={`relative inline-flex items-center px-2 sm:px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  currentPage === pagination.total_pages
                    ? isDark
                      ? 'text-gray-500 bg-gray-700 border border-gray-600'
                      : 'text-gray-400 bg-gray-100 border border-gray-200'
                    : isDark
                    ? 'text-gray-300 bg-gray-700 border border-gray-600 hover:bg-gray-600'
                    : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                }`}
              >
                <span className="hidden sm:inline">Next</span>
                <svg className="w-4 h-4 sm:ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
                </div>
              )}

              {/* Items Per Page - Hidden on mobile */}
              <div className="hidden sm:flex items-center space-x-2">
                <span className={`text-sm ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Show:
                </span>
                <select
                  value={limit}
                  onChange={(e) => {
                    // Note: limit is currently hardcoded, but this could be made dynamic
                    console.log('Items per page changed to:', e.target.value);
                  }}
                  className={`px-2 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    isDark
                      ? 'bg-gray-600 border-gray-500 text-gray-100'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

          {/* Comprehensive Details Modal */}
          {showDetailsModal && selectedChurchId && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-11/12 max-w-6xl shadow-lg rounded-md bg-white dark:bg-gray-800">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Comprehensive KYC Review</h3>
                  <button
                    onClick={closeDetailsModal}
                    className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                {detailsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-8 border-b-2 border-blue-600 dark:border-blue-400 mx-auto"></div>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Loading church details...</p>
                  </div>
                ) : churchDetails ? (
              <>
                  <div className="space-y-6 max-h-[600px] overflow-y-auto">
                    {/* Church Information */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                        <BuildingOfficeIcon className="w-5 h-5 mr-2" />
                        Church Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Legal Name</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.legal_name || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">EIN</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.ein || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.email || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.phone || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Website</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.website || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Primary Purpose</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.primary_purpose || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Church Name</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.name || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">KYC State</label>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.kyc_state || 'N/A'}</p>
                        </div>
                      </div>
                    </div>

                                 {/* Address Information */}
                 <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                   <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                     <MapPinIcon className="w-5 h-5 mr-2" />
                     Address Information
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Address Line 1</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.address_line_1 || churchDetails.church?.address || 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Address Line 2</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.address_line_2 || 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">City</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.city || 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">State</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.state || 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">ZIP Code</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.zip_code || 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Country</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.country || 'N/A'}</p>
                     </div>
                   </div>
                 </div>

                 {/* Financial & Banking Information */}
                 <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                   <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                     <GlobeAltIcon className="w-5 h-5 mr-2" />
                     Financial & Banking Information
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stripe Account ID</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.stripe_information?.stripe_account_id || 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stripe Account Status</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">
                         {churchDetails.stripe_information?.stripe_account_id ? 
                           (churchDetails.stripe_information?.charges_enabled && churchDetails.stripe_information?.payouts_enabled ? 'Active' : 
                            'Pending Verification') : 
                           'Not Connected'}
                       </p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Charges Enabled</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.stripe_information?.charges_enabled ? 'Yes' : 'No'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payouts Enabled</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.stripe_information?.payouts_enabled ? 'Yes' : 'No'}</p>
                     </div>
                       <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Disabled Reason</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.stripe_information?.disabled_reason || 'N/A'}</p>
                       </div>
                   </div>
                 </div>

                                 {/* Beneficial Owners */}
                 {churchDetails.kyc_data?.control_persons && churchDetails.kyc_data.control_persons.length > 0 && (
                   <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                     <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                       <UserIcon className="w-5 h-5 mr-2" />
                       Beneficial Owners ({churchDetails.kyc_data.control_persons.length})
                     </h4>
                     <div className="space-y-4">
                       {churchDetails.kyc_data.control_persons.map((owner: any, index: number) => (
                         <div key={owner.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">{`${owner.first_name} ${owner.last_name}`}</p>
                             </div>
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">{owner.title || 'N/A'}</p>
                             </div>
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">{owner.email || 'N/A'}</p>
                             </div>
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">{owner.phone || 'N/A'}</p>
                             </div>
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date of Birth</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">{owner.date_of_birth || 'N/A'}</p>
                             </div>
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">SSN (Last 4)</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">{owner.ssn_last_four ? `****${owner.ssn_last_four}` : 'N/A'}</p>
                             </div>
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Address</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">
                                 {owner.address_line_1 || ''} {owner.address_line_2 || ''} {owner.city || ''}, {owner.state || ''} {owner.zip_code || ''}
                               </p>
                             </div>
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">ID Type</label>
                               <p className="text-sm text-gray-900 dark:text-gray-100">{owner.id_type || 'N/A'}</p>
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}



                                                   {/* Documents */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                        <DocumentIcon className="w-5 h-5 mr-2" />
                        Required Documents
                      </h4>
                      <button
                        onClick={() => {
                          refetch();
                          if (selectedChurchId) {
                            refetchDetails();
                          }
                        }}
                        className="inline-flex items-center px-2 py-1 text-xs font-medium rounded text-blue-700 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/30"
                      >
                        <ArrowPathIcon className="w-3 h-3 mr-1" />
                        Refresh
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {Object.entries(churchDetails.kyc_data?.documents || {}).map(([docType, docInfo]) => {
                       // Handle both old format (direct URL) and new format (object with url property)
                       const docUrl = typeof docInfo === 'string' ? docInfo : (docInfo as any)?.url;
                       // A document is considered uploaded if it has a URL (old format) or if uploaded flag is true (new format)
                       const isUploaded = typeof docInfo === 'string' ? !!docInfo : (docInfo as any)?.uploaded || !!(docInfo as any)?.url;
                       // For uploaded documents, default to 'pending' status if not specified
                       const docStatus = typeof docInfo === 'string' ? 'pending' : (docInfo as any)?.status || 'pending';
                       
                       return (
                         <div key={docType} className="border border-gray-200 dark:border-gray-600 rounded-lg p-3">
                           <div className="flex items-center justify-between">
                             <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                 {docType.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                               </label>
                                                               <div className="mt-1">
                                  {isUploaded ? (
                                    docUrl ? (
                                      <span className="text-green-600 dark:text-green-400 text-sm">✓ Uploaded</span>
                                    ) : (
                                      <span className="text-yellow-600 dark:text-yellow-400 text-sm">Processing...</span>
                                    )
                                  ) : (
                                    <span className="text-red-600 dark:text-red-400 text-sm">Not uploaded</span>
                                  )}
                                </div>
                             </div>
                             <div className="flex flex-col items-end space-y-2">
                               {getDocumentStatusBadge(docStatus)}
                                                               {isUploaded && (
                                  <div className="flex space-x-1">
                                    {/* Show view button for documents that have URLs */}
                                    {docUrl && (
                                      <button
                                        onClick={() => handleViewDocument(docType, docUrl)}
                                        className="inline-flex items-center px-2 py-1 text-xs font-medium rounded text-blue-700 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/30"
                                      >
                                        <EyeIcon className="w-3 h-3 mr-1" />
                                        View
                                      </button>
                                    )}
                                    
                                    {/* Show approve button for documents that are not approved */}
                                    {docStatus !== 'approved' && (
                                      <button
                                                                                 onClick={() => {
                                           setSelectedDocument({ type: docType, name: docType.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) });
                                           setDocumentApprovalNotes('');
                                           setShowDocumentApprovalModal(true);
                                         }}
                                        className="inline-flex items-center px-2 py-1 text-xs font-medium rounded text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/30"
                                      >
                                        <CheckCircleIcon className="w-3 h-3 mr-1" />
                                        Approve
                                      </button>
                                    )}
                                    
                                    {/* Show reject button for documents that are not rejected */}
                                    {docStatus !== 'rejected' && (
                                      <button
                                                                                 onClick={() => {
                                           setSelectedDocument({ type: docType, name: docType.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) });
                                           setDocumentRejectionReason('');
                                           setShowDocumentRejectionModal(true);
                                         }}
                                        className="inline-flex items-center px-2 py-1 text-xs font-medium rounded text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/20 hover:bg-red-200 dark:hover:bg-red-900/30"
                                      >
                                        <XCircleIcon className="w-3 h-3 mr-1" />
                                        Reject
                                      </button>
                                    )}
                                    
                                    {/* Always show notes button */}
                                    <button
                                                                             onClick={() => {
                                         setSelectedDocument({ type: docType, name: docType.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) });
                                         setDocumentNotes('');
                                         setShowDocumentNotesModal(true);
                                       }}
                                      className="inline-flex items-center px-2 py-1 text-xs font-medium rounded text-blue-700 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/30"
                                    >
                                      <ChatBubbleLeftRightIcon className="w-3 h-3 mr-1" />
                                      Notes
                                    </button>
                                  </div>
                                )}
                             </div>
                           </div>
                         </div>
                       );
                     })}
                   </div>
                 </div>

                                 {/* Attestations */}
                 <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                   <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                     <CheckBadgeIcon className="w-5 h-5 mr-2" />
                     Compliance Attestations
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {Object.entries(churchDetails.kyc_data?.compliance_attestations || {}).map(([attestation, value]) => (
                       <div key={attestation} className="flex items-center">
                         {value ? (
                           <CheckCircleIcon className="w-5 h-5 text-green-500 dark:text-green-400 mr-2" />
                         ) : (
                           <XCircleIcon className="w-5 h-5 text-red-500 dark:text-red-400 mr-2" />
                         )}
                         <span className="text-sm text-gray-900 dark:text-gray-100">
                                                       {attestation.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                         </span>
                       </div>
                     ))}
                   </div>
                 </div>

                 {/* KYC Application Timeline */}
                 <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                   <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                     <ClockIcon className="w-5 h-5 mr-2" />
                     KYC Application Timeline
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Application Created</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.created_at ? formatDate(churchDetails.church.created_at) : 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Last Updated</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.updated_at ? formatDate(churchDetails.church.updated_at) : 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">KYC Submitted</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.submission_info?.submitted_at ? formatDate(churchDetails.submission_info.submitted_at) : 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Status</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{getStatusBadge(churchDetails.church?.kyc_status)}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">KYC State</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.church?.kyc_state || 'N/A'}</p>
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Documents Uploaded</label>
                       <p className="text-sm text-gray-900 dark:text-gray-100">{churchDetails.kyc_data?.documents ? Object.keys(churchDetails.kyc_data.documents).length : 0} / Required</p>
                     </div>
                   </div>
                 </div>

                                 {/* Admin Notes & Communication History */}
                 <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                   <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                     <ChatBubbleLeftRightIcon className="w-5 h-5 mr-2" />
                     Admin Notes & Communication History
                   </h4>
                   <div className="space-y-4">
                     <div>
                       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                         Current Admin Notes
                       </label>
                       <p className="text-sm text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-600">
                         {churchDetails.submission_info?.admin_notes || 'No notes added yet'}
                       </p>
                     </div>
                     {churchDetails.audit_logs && churchDetails.audit_logs.length > 0 && (
                       <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                           Audit Logs
                         </label>
                         <div className="space-y-3 max-h-48 overflow-y-auto">
                           {churchDetails.audit_logs.map((log: any, index: number) => (
                             <div key={index} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-600 shadow-sm">
                               <div className="flex items-start justify-between mb-2">
                                 <div className="flex items-center space-x-2">
                                   <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                     log.action === 'KYC_APPROVED' ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400' :
                                     log.action === 'KYC_REJECTED' ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400' :
                                     log.action === 'KYC_INFO_REQUESTED' ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-400' :
                                     log.action === 'NOTES_ADDED' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400' :
                                     log.action === 'DOCUMENT_APPROVED' ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400' :
                                     log.action === 'DOCUMENT_REJECTED' ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400' :
                                     'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
                                   }`}>
                                                                           {log.action.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                                   </span>
                                   <span className="text-xs text-gray-500 dark:text-gray-400">
                                     {log.actor_type === 'internal_admin' ? 'Admin' : 
                                      log.actor_type === 'church_admin' ? 'Church Admin' : 
                                      log.actor_type || 'System'}
                                   </span>
                                 </div>
                                 <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                                   {log.created_at ? formatDate(log.created_at) : 'N/A'}
                                 </span>
                               </div>
                               
                               {log.details && (
                                 <div className="text-sm text-gray-700 dark:text-gray-300">
                                   {(() => {
                                     try {
                                       const details = typeof log.details === 'string' ? JSON.parse(log.details) : log.details;
                                       
                                       if (log.action === 'KYC_APPROVED') {
                                         return (
                                           <div className="space-y-1">
                                             <p><span className="font-medium">Notes:</span> {details.notes || 'No notes provided'}</p>
                                             {details.approved_by && <p><span className="font-medium">Approved by:</span> Admin #{details.approved_by}</p>}
                                           </div>
                                         );
                                       }
                                       
                                       if (log.action === 'KYC_REJECTED') {
                                         return (
                                           <div className="space-y-1">
                                             <p><span className="font-medium">Reason:</span> {details.reason || 'No reason provided'}</p>
                                             {details.rejected_by && <p><span className="font-medium">Rejected by:</span> Admin #{details.rejected_by}</p>}
                                           </div>
                                         );
                                       }
                                       
                                       if (log.action === 'KYC_INFO_REQUESTED') {
                                         return (
                                           <div className="space-y-1">
                                             <p><span className="font-medium">Required Info:</span> {details.required_info || 'No details provided'}</p>
                                             {details.notes && <p><span className="font-medium">Notes:</span> {details.notes}</p>}
                                           </div>
                                         );
                                       }
                                       
                                       if (log.action === 'NOTES_ADDED') {
                                         return (
                                           <div className="space-y-1">
                                             <p><span className="font-medium">Notes:</span> {details.notes || 'No notes provided'}</p>
                                             {details.timestamp && <p><span className="font-medium">Added:</span> {formatDate(details.timestamp)}</p>}
                                           </div>
                                         );
                                       }
                                       
                                       if (log.action === 'DOCUMENT_APPROVED') {
                                         return (
                                           <div className="space-y-1">
                                             <p><span className="font-medium">Document:</span> {details.document_type || 'Unknown document'}</p>
                                             {details.notes && <p><span className="font-medium">Notes:</span> {details.notes}</p>}
                                           </div>
                                         );
                                       }
                                       
                                       if (log.action === 'DOCUMENT_REJECTED') {
                                         return (
                                           <div className="space-y-1">
                                             <p><span className="font-medium">Document:</span> {details.document_type || 'Unknown document'}</p>
                                             <p><span className="font-medium">Reason:</span> {details.reason || 'No reason provided'}</p>
                                             {details.notes && <p><span className="font-medium">Notes:</span> {details.notes}</p>}
                                           </div>
                                         );
                                       }
                                       
                                       // Generic fallback for other actions
                                       if (typeof details === 'object') {
                                         return (
                                           <div className="space-y-1">
                                             {Object.entries(details).map(([key, value]) => (
                                                                                               <p key={key}>
                                                  <span className="font-medium">{key.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}:</span> {String(value)}
                                                </p>
                                             ))}
                                           </div>
                                         );
                                       }
                                       
                                       return <p>{String(details)}</p>;
                                     } catch (e) {
                                       return <p className="text-gray-500 dark:text-gray-400 italic">Unable to parse details</p>;
                                     }
                                   })()}
                                 </div>
                               )}
                               
                               {!log.details && (
                                 <p className="text-gray-500 dark:text-gray-400 italic text-sm">No additional details</p>
                               )}
                             </div>
                           ))}
                         </div>
                       </div>
                     )}
                   </div>
                 </div>

                 {/* Admin Actions */}
                 {churchDetails.church?.kyc_status === 'pending' && (
                   <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                     <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Admin Actions</h4>
                     <div className="space-y-4">
                       <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                           Approval Notes (required)
                         </label>
                         <textarea
                           value={approvalNotes}
                           onChange={(e) => setApprovalNotes(e.target.value)}
                           className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                           rows={3}
                           placeholder="Enter approval notes..."
                         />
                       </div>
                       <div className="flex space-x-3">
                         <button
                           onClick={() => handleApprove(selectedChurchId)}
                           disabled={!approvalNotes.trim()}
                           className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                         >
                           <CheckCircleIcon className="w-4 h-4 mr-2" />
                           Approve Application
                         </button>
                         <button
                           onClick={() => setShowRejectModal(true)}
                           className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                         >
                           <XCircleIcon className="w-4 h-4 mr-2" />
                           Reject Application
                         </button>
                         <button
                           onClick={() => setShowRequestInfoModal(true)}
                           className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                         >
                           <InformationCircleIcon className="w-4 h-4 mr-2" />
                           Request Additional Info
                         </button>
                       </div>
                     </div>
                   </div>
                 )}
              </div>
              </>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-600 dark:text-gray-400">Failed to load church details</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes Modal */}
          {showNotesModal && selectedChurchId && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Add Notes</h3>
                  <button
                    onClick={() => setShowNotesModal(false)}
                    className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  rows={4}
                  placeholder="Enter notes about this KYC application..."
                />
                <div className="flex justify-end space-x-3 mt-4">
                  <button
                    onClick={() => setShowNotesModal(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleUpdateNotes(selectedChurchId)}
                    className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          )}

      {/* Request Info Modal */}
      {showRequestInfoModal && selectedChurchId && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Request Additional Information</h3>
              <button
                onClick={() => setShowRequestInfoModal(false)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Required Information
                </label>
                <textarea
                  value={requestInfo}
                  onChange={(e) => setRequestInfo(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  rows={3}
                  placeholder="Specify what additional information is required..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Additional Notes
                </label>
                <textarea
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  rows={2}
                  placeholder="Optional additional notes..."
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={() => setShowRequestInfoModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRequestInfo(selectedChurchId)}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-orange-600 hover:bg-orange-700"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && selectedChurchId && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Approve KYC Application</h3>
              <button
                onClick={() => setShowApprovalModal(false)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Approval Notes (optional)
              </label>
              <textarea
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                rows={4}
                placeholder="Add any notes about the approval (optional)..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleApprove(selectedChurchId)}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                Approve Application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedChurchId && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Reject KYC Application</h3>
              <button
                onClick={() => setShowRejectModal(false)}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rejection Reason (required)
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                rows={4}
                placeholder="Provide a detailed reason for rejection..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(selectedChurchId)}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Reject Application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Approval Modal */}
      {showDocumentApprovalModal && selectedChurchId && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Approve Document</h3>
              <button
                onClick={() => {
                  setShowDocumentApprovalModal(false);
                  setSelectedDocument(null);
                  setDocumentApprovalNotes('');
                }}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Approving: <span className="font-medium">{selectedDocument.name}</span>
              </p>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Approval Notes (optional)
              </label>
              <textarea
                value={documentApprovalNotes}
                onChange={(e) => setDocumentApprovalNotes(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                rows={4}
                placeholder="Add any notes about the approval..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDocumentApprovalModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleApproveDocument(selectedChurchId, selectedDocument.type, documentApprovalNotes);
                  setShowDocumentApprovalModal(false);
                }}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                Approve Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Rejection Modal */}
      {showDocumentRejectionModal && selectedChurchId && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Reject Document</h3>
              <button
                onClick={() => {
                  setShowDocumentRejectionModal(false);
                  setSelectedDocument(null);
                  setDocumentRejectionReason('');
                }}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Rejecting: <span className="font-medium">{selectedDocument.name}</span>
              </p>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rejection Reason (required)
              </label>
              <textarea
                value={documentRejectionReason}
                onChange={(e) => setDocumentRejectionReason(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                rows={4}
                placeholder="Provide a detailed reason for rejection..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDocumentRejectionModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (documentRejectionReason.trim()) {
                    handleRejectDocument(selectedChurchId, selectedDocument.type, documentRejectionReason);
                    setShowDocumentRejectionModal(false);
                  } else {
                    console.error('Please provide a rejection reason');
                  }
                }}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Reject Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Notes Modal */}
      {showDocumentNotesModal && selectedChurchId && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Add Document Notes</h3>
                            <button
                onClick={() => {
                  setShowDocumentNotesModal(false);
                  setSelectedDocument(null);
                  setDocumentNotes('');
                }}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Document: <span className="font-medium">{selectedDocument.name}</span>
              </p>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notes
              </label>
              <textarea
                value={documentNotes}
                onChange={(e) => setDocumentNotes(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                rows={4}
                placeholder="Add notes about this document..."
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDocumentNotesModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (documentNotes.trim()) {
                    handleAddDocumentNotes(selectedChurchId, selectedDocument.type, documentNotes);
                    setShowDocumentNotesModal(false);
                  } else {
                    console.error('Please enter notes');
                  }
                }}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {showDocumentViewer && selectedDocumentUrl && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    {selectedDocumentName}
                  </h3>
                  <button
                    onClick={() => setShowDocumentViewer(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>
                                 <div className="w-full h-[800px]">
                   <iframe
                     src={selectedDocumentUrl}
                     className="w-full h-full border-0"
                     title={selectedDocumentName}
                   />
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KYCPage;
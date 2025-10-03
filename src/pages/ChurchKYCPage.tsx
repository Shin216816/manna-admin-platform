import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetChurchKYCDetailsQuery, useApproveChurchKYCMutation, useRejectChurchKYCMutation } from '../store/services/api';
import Card from '../components/design-system/Card';
import Button from '../components/design-system/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import DropdownMenu from '../components/design-system/DropdownMenu';

interface ChurchKYCData {
  church: {
    id: number;
    name: string;
    legal_name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
    website: string;
    ein: string;
    primary_purpose: string;
    kyc_status: string;
    kyc_state: string;
    charges_enabled: boolean;
    payouts_enabled: boolean;
    disabled_reason: string;
    requirements_json: any;
    created_at: string;
    updated_at: string;
  };
  kyc_data: {
    legal_information: {
      legal_name: string;
      ein: string;
      website: string;
      phone: string;
      email: string;
      address: string;
      address_line_2: string;
      city: string;
      state: string;
      zip_code: string;
      country: string;
      primary_purpose: string;
      formation_date: string;
      formation_state: string;
    };
    control_persons: Array<{
      first_name: string;
      last_name: string;
      title: string;
      email: string;
      phone: string;
      date_of_birth: string;
      ssn: string;
      address: string;
      city: string;
      state: string;
      zip_code: string;
      country_of_residence: string;
    }>;
    documents: Record<string, {
      status: string;
      uploaded_at: string;
      file_path: string;
      file_name: string;
      file_size: number;
      notes: string;
    }>;
    compliance_attestations: {
      tax_exempt: boolean;
      anti_terrorism: boolean;
      legitimate_entity: boolean;
    };
    completion_status: {
      overall_percentage: number;
      document_percentage: number;
      completed_fields: number;
      total_fields: number;
      uploaded_documents: number;
      total_documents: number;
    };
  };
  stripe_information: {
    stripe_account_id: string;
    charges_enabled: boolean;
    payouts_enabled: boolean;
    disabled_reason: string;
    requirements: any;
  };
  audit_logs: Array<{
    id: number;
    action: string;
    actor_type: string;
    actor_id: number;
    resource_type: string;
    resource_id: number;
    additional_data: any;
    created_at: string;
    ip_address: string;
    user_agent: string;
  }>;
  submission_info: {
    submitted_at: string;
    last_updated: string;
    submission_id: string;
    review_notes: string;
    admin_notes: string;
  };
}

const ChurchKYCPage: React.FC = () => {
  const { id: churchId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const { 
    data: kycResponse, 
    isLoading, 
    error, 
    refetch 
  } = useGetChurchKYCDetailsQuery(parseInt(churchId || '0'));

  const [approveKYC, { isLoading: isApproving }] = useApproveChurchKYCMutation();
  const [rejectKYC, { isLoading: isRejecting }] = useRejectChurchKYCMutation();

  const data: ChurchKYCData | null = kycResponse?.data || null;

  const handleStatusUpdate = async () => {
    if (!selectedStatus || !data) return;
    
    try {
      if (selectedStatus === 'approved') {
        await approveKYC({
          id: data.church.id,
          data: { notes: adminNotes }
        }).unwrap();
      } else if (selectedStatus === 'rejected') {
        await rejectKYC({
          id: data.church.id,
          data: { reason: adminNotes, notes: adminNotes }
        }).unwrap();
      }
      
      setShowStatusModal(false);
      setSelectedStatus('');
      setAdminNotes('');
      refetch();
    } catch (error) {
      console.error('Failed to update KYC status:', error);
    }
  };

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    setShowStatusModal(true);
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };


  const getCompletionColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600 dark:text-green-400';
    if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Error Loading KYC Details
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {error && 'data' in error ? String(error.data) : 'Failed to load church KYC details'}
          </p>
          <Button onClick={() => refetch()} variant="primary">
            Try Again
          </Button>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            No KYC Data
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            No KYC data available for this church.
          </p>
          <Button onClick={() => navigate('/churches')} variant="primary">
            Back to Churches
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Church KYC Details
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {data.church.name} - KYC compliance and verification
              </p>
            </div>
            <Button
              onClick={() => navigate('/churches')}
              variant="secondary"
            >
              Back to Churches
            </Button>
          </div>
        </div>

        {/* KYC Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-md flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">KYC Status</p>
                  <div className="mt-1 text-sm text-gray-900 dark:text-gray-100">{data.church.kyc_status}</div>
                </div>
              </div>
              <DropdownMenu
                trigger={
                  <Button variant="secondary" size="sm">
                    Manage Status
                  </Button>
                }
                items={[
                  { label: 'Approve', onClick: () => handleStatusChange('approved') },
                  { label: 'Reject', onClick: () => handleStatusChange('rejected') },
                  { label: 'Request More Info', onClick: () => handleStatusChange('pending') },
                  { label: 'Reset', onClick: () => handleStatusChange('not_submitted') }
                ]}
              />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Completion</p>
                <p className={`text-2xl font-semibold ${getCompletionColor(data.kyc_data.completion_status.overall_percentage)}`}>
                  {data.kyc_data.completion_status.overall_percentage}%
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Documents</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                  {data.kyc_data.completion_status.uploaded_documents}/{data.kyc_data.completion_status.total_documents}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Stripe Status</p>
                <div className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {data.stripe_information.charges_enabled ? 'Enabled' : 'Disabled'}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', name: 'Overview' },
                { id: 'legal', name: 'Legal Information' },
                { id: 'documents', name: 'Documents' },
                { id: 'control-persons', name: 'Control Persons' },
                { id: 'audit', name: 'Audit Log' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Church Information */}
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Church Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Church Name</label>
                  <p className="text-gray-900 dark:text-gray-100">{data.church.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Legal Name</label>
                  <p className="text-gray-900 dark:text-gray-100">{data.church.legal_name || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">EIN</label>
                  <p className="text-gray-900 dark:text-gray-100">{data.church.ein || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</label>
                  <p className="text-gray-900 dark:text-gray-100">{data.church.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</label>
                  <p className="text-gray-900 dark:text-gray-100">{data.church.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Website</label>
                  <p className="text-gray-900 dark:text-gray-100">{data.church.website || 'Not provided'}</p>
                </div>
              </div>
            </Card>

            {/* Compliance Attestations */}
            <Card className="p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Compliance Attestations</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 dark:text-gray-100">
                    {data.kyc_data.compliance_attestations.tax_exempt ? 'Tax Exempt' : 'Not Tax Exempt'}
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 dark:text-gray-100">
                    {data.kyc_data.compliance_attestations.anti_terrorism ? 'Anti-Terrorism Compliant' : 'Not Compliant'}
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="text-sm text-gray-900 dark:text-gray-100">
                    {data.kyc_data.compliance_attestations.legitimate_entity ? 'Legitimate Entity' : 'Not Verified'}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'legal' && (
          <Card className="p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Legal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(data.kyc_data.legal_information).map(([key, value]) => (
                <div key={key}>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400 capitalize">
                    {key.replace(/_/g, ' ')}
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">{value || 'Not provided'}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'documents' && (
          <Card className="p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Document Status</h3>
            <div className="space-y-4">
              {Object.entries(data.kyc_data.documents).map(([docType, docInfo]) => (
                <div key={docType} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 capitalize">
                      {docType.replace(/_/g, ' ')}
                    </h4>
                    {docInfo.file_name && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">{docInfo.file_name}</p>
                    )}
                    {docInfo.uploaded_at && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Uploaded: {formatDateTime(docInfo.uploaded_at)}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-900 dark:text-gray-100">{docInfo.status}</div>
                    {docInfo.file_size && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {(docInfo.file_size / 1024).toFixed(1)} KB
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'control-persons' && (
          <Card className="p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Control Persons</h3>
            {data.kyc_data.control_persons.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">No control persons listed</p>
            ) : (
              <div className="space-y-6">
                {data.kyc_data.control_persons.map((person, index) => (
                  <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">
                      {person.first_name} {person.last_name}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Title</label>
                        <p className="text-gray-900 dark:text-gray-100">{person.title}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</label>
                        <p className="text-gray-900 dark:text-gray-100">{person.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</label>
                        <p className="text-gray-900 dark:text-gray-100">{person.phone}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Date of Birth</label>
                        <p className="text-gray-900 dark:text-gray-100">{person.date_of_birth}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {activeTab === 'audit' && (
          <Card className="p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Audit Log</h3>
            {data.audit_logs.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">No audit logs available</p>
            ) : (
              <div className="space-y-4">
                {data.audit_logs.map((log) => (
                  <div key={log.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">{log.action}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {log.actor_type} • {formatDateTime(log.created_at)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 dark:text-gray-400">{log.ip_address}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Status Update Modal */}
        {showStatusModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Update KYC Status
                </h3>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    New Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="">Select Status</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="pending">Pending</option>
                    <option value="not_submitted">Not Submitted</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Admin Notes
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
                    placeholder="Add notes about this status change..."
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowStatusModal(false);
                      setSelectedStatus('');
                      setAdminNotes('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleStatusUpdate}
                    disabled={!selectedStatus || isApproving || isRejecting}
                  >
                    {isApproving || isRejecting ? 'Updating...' : 'Update Status'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChurchKYCPage;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApproveKYCMutation, useRejectKYCMutation } from '../store/services/api';
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  UserIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  EyeIcon,
  DocumentMagnifyingGlassIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

interface KYCApplication {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  ein: string;
  kyc_state: string;
  stripe_account_id: string;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  disabled_reason: string | null;
  created_at: string;
  updated_at: string;
  admin: {
    id: number;
    name: string;
    email: string;
  };
  kyc_info: {
    legal_name: string;
    ein: string;
    website: string;
    phone: string;
    email: string;
    address_line_1: string;
    address_line_2: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
    status: string;
    submitted_at: string;
    documents: {
      articles_of_incorporation: string;
      tax_exempt_letter: string;
      bank_statement: string;
      board_resolution: string;
    };
    attestations: {
      tax_exempt: boolean;
      anti_terrorism: boolean;
      legitimate_entity: boolean;
      consent_checks: boolean;
      ownership_disclosed: boolean;
      info_accurate: boolean;
    };
    beneficial_owners: Array<{
      id: number;
      first_name: string;
      last_name: string;
      full_name: string;
      title: string;
      email: string;
      date_of_birth: string;
      ssn: string;
      address_line_1: string;
      city: string;
      state: string;
      zip_code: string;
      id_type: string;
      id_number: string;
      is_control_person: boolean;
      created_at: string;
    }>;
    validation: {
      valid: boolean;
      errors: string[];
      warnings: string[];
      completeness_percentage: number;
    };
  };
}

const KYCNewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [kycData, setKycData] = useState<KYCApplication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const [approveKYC] = useApproveKYCMutation();
  const [rejectKYC] = useRejectKYCMutation();

  useEffect(() => {
    fetchKYCData();
  }, [id]);

  const fetchKYCData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/v1/admin/kyc-new/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch KYC data');
      }
      const data = await response.json();
      setKycData(data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!kycData) return;
    
    if (window.confirm('Are you sure you want to approve this KYC application?')) {
      try {
        await approveKYC({ 
          church_id: kycData.id, 
          notes: 'Approved by internal admin' 
        }).unwrap();
        navigate('/kyc');
      } catch (error: any) {
        console.error('Failed to approve KYC:', error);
      }
    }
  };

  const handleReject = async () => {
    if (!kycData || !rejectionReason.trim()) return;
    
    try {
      await rejectKYC({ 
        church_id: kycData.id, 
        reason: rejectionReason
      }).unwrap();
      setShowRejectModal(false);
      setRejectionReason('');
      navigate('/kyc');
    } catch (error: any) {
      console.error('Failed to reject KYC:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <ClockIcon className="w-3 h-3 mr-1" />
            Pending
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircleIcon className="w-3 h-3 mr-1" />
            Rejected
          </span>
        );
      case 'needs_info':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
            <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
            Needs Info
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status || 'Not Submitted'}
          </span>
        );
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading KYC application...</div>
      </div>
    );
  }

  if (error || !kycData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Error loading KYC application. Please try again.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">KYC Application Review</h1>
            <p className="text-gray-600">Review KYC application for {kycData.name}</p>
          </div>
          <div className="flex items-center space-x-3">
            {getStatusBadge(kycData.kyc_state)}
            <button
              onClick={() => navigate('/kyc')}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Back to List
            </button>
          </div>
        </div>
      </div>

      {/* Church Information */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <BuildingOfficeIcon className="h-5 w-5 mr-2" />
            Church Information
          </h2>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Church Name</label>
              <p className="mt-1 text-sm text-gray-900">{kycData.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">EIN</label>
              <p className="mt-1 text-sm text-gray-900">{kycData.ein}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{kycData.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <p className="mt-1 text-sm text-gray-900">{kycData.phone}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Website</label>
              <p className="mt-1 text-sm text-gray-900">{kycData.website || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <p className="mt-1 text-sm text-gray-900">
                {kycData.address}, {kycData.city}, {kycData.state} {kycData.zip_code}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stripe Account Information */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <CheckCircleIcon className="h-5 w-5 mr-2" />
            Stripe Account Information
          </h2>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Stripe Account ID</label>
              <p className="mt-1 text-sm text-gray-900 font-mono">
                {kycData.stripe_account_id || 'Not Created'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Account Status</label>
              <div className="mt-1">
                {kycData.stripe_account_id ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Charges Enabled</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        kycData.charges_enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {kycData.charges_enabled ? 'Yes' : 'No'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Payouts Enabled</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        kycData.payouts_enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {kycData.payouts_enabled ? 'Yes' : 'No'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">KYC State</span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {kycData.kyc_state || 'Unknown'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Not Created
                  </span>
                )}
              </div>
            </div>
            {kycData.disabled_reason && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Disabled Reason</label>
                <p className="mt-1 text-sm text-red-600">{kycData.disabled_reason}</p>
              </div>
            )}
            {kycData.stripe_account_id && (
              <div className="md:col-span-2">
                <button
                  onClick={() => window.open(`https://dashboard.stripe.com/connect/accounts/${kycData.stripe_account_id}`, '_blank')}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <EyeIcon className="h-4 w-4 mr-2" />
                  View in Stripe Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KYC Information */}
      {kycData.kyc_info && (
        <>
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                KYC Information
              </h2>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Legal Name</label>
                  <p className="mt-1 text-sm text-gray-900">{kycData.kyc_info.legal_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">EIN</label>
                  <p className="mt-1 text-sm text-gray-900">{kycData.kyc_info.ein}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <p className="mt-1 text-sm text-gray-900">{kycData.kyc_info.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <p className="mt-1 text-sm text-gray-900">{kycData.kyc_info.phone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Website</label>
                  <p className="mt-1 text-sm text-gray-900">{kycData.kyc_info.website || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {kycData.kyc_info.address_line_1}
                    {kycData.kyc_info.address_line_2 && `, ${kycData.kyc_info.address_line_2}`}
                    <br />
                    {kycData.kyc_info.city}, {kycData.kyc_info.state} {kycData.kyc_info.zip_code}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Validation Status */}
          {kycData.kyc_info.validation && (
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 flex items-center">
                  <DocumentMagnifyingGlassIcon className="h-5 w-5 mr-2" />
                  Validation Status
                </h2>
              </div>
              <div className="px-6 py-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-700">Completeness</span>
                  <span className="text-sm text-gray-500">{kycData.kyc_info.validation.completeness_percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div 
                    className={`h-2 rounded-full ${
                      kycData.kyc_info.validation.completeness_percentage >= 100 
                        ? 'bg-green-600' 
                        : kycData.kyc_info.validation.completeness_percentage >= 80 
                        ? 'bg-yellow-600' 
                        : 'bg-red-600'
                    }`}
                    style={{ width: `${kycData.kyc_info.validation.completeness_percentage}%` }}
                  ></div>
                </div>
                
                {kycData.kyc_info.validation.errors.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-red-700 mb-2">Errors</h4>
                    <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                      {kycData.kyc_info.validation.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {kycData.kyc_info.validation.warnings.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-yellow-700 mb-2">Warnings</h4>
                    <ul className="list-disc list-inside text-sm text-yellow-600 space-y-1">
                      {kycData.kyc_info.validation.warnings.map((warning, index) => (
                        <li key={index}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Attestations */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Compliance Attestations</h2>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  {kycData.kyc_info.attestations.tax_exempt ? (
                    <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  ) : (
                    <XMarkIcon className="h-5 w-5 text-red-500 mr-2" />
                  )}
                  <span className="text-sm text-gray-900">Tax Exempt Organization</span>
                </div>
                <div className="flex items-center">
                  {kycData.kyc_info.attestations.anti_terrorism ? (
                    <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  ) : (
                    <XMarkIcon className="h-5 w-5 text-red-500 mr-2" />
                  )}
                  <span className="text-sm text-gray-900">Anti-Terrorism Compliance</span>
                </div>
                <div className="flex items-center">
                  {kycData.kyc_info.attestations.legitimate_entity ? (
                    <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  ) : (
                    <XMarkIcon className="h-5 w-5 text-red-500 mr-2" />
                  )}
                  <span className="text-sm text-gray-900">Legitimate Business Entity</span>
                </div>
                <div className="flex items-center">
                  {kycData.kyc_info.attestations.consent_checks ? (
                    <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  ) : (
                    <XMarkIcon className="h-5 w-5 text-red-500 mr-2" />
                  )}
                  <span className="text-sm text-gray-900">Consent to Background Checks</span>
                </div>
                <div className="flex items-center">
                  {kycData.kyc_info.attestations.ownership_disclosed ? (
                    <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  ) : (
                    <XMarkIcon className="h-5 w-5 text-red-500 mr-2" />
                  )}
                  <span className="text-sm text-gray-900">Ownership Information Disclosed</span>
                </div>
                <div className="flex items-center">
                  {kycData.kyc_info.attestations.info_accurate ? (
                    <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  ) : (
                    <XMarkIcon className="h-5 w-5 text-red-500 mr-2" />
                  )}
                  <span className="text-sm text-gray-900">Information is Accurate</span>
                </div>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Documents</h2>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(kycData.kyc_info.documents).map(([docType, url]) => (
                  <div key={docType} className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {docType.replace(/_/g, ' ')}
                    </span>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200"
                      >
                        <EyeIcon className="w-3 h-3 mr-1" />
                        View
                      </a>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-gray-500 bg-gray-100">
                        Not Uploaded
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Beneficial Owners */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Beneficial Owners ({kycData.kyc_info.beneficial_owners.length})
              </h2>
            </div>
            <div className="px-6 py-4">
              {kycData.kyc_info.beneficial_owners.length === 0 ? (
                <p className="text-sm text-gray-500">No beneficial owners added.</p>
              ) : (
                <div className="space-y-4">
                  {kycData.kyc_info.beneficial_owners.map((owner) => (
                    <div key={owner.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Name</label>
                          <p className="mt-1 text-sm text-gray-900">{owner.full_name}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Title</label>
                          <p className="mt-1 text-sm text-gray-900">{owner.title || 'N/A'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Email</label>
                          <p className="mt-1 text-sm text-gray-900">{owner.email}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                          <p className="mt-1 text-sm text-gray-900">{formatDate(owner.date_of_birth)}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">SSN</label>
                          <p className="mt-1 text-sm text-gray-900">***-**-{owner.ssn.slice(-4)}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Control Person</label>
                          <p className="mt-1 text-sm text-gray-900">
                            {owner.is_control_person ? 'Yes' : 'No'}
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700">Address</label>
                          <p className="mt-1 text-sm text-gray-900">
                            {owner.address_line_1}, {owner.city}, {owner.state} {owner.zip_code}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Action Buttons */}
      {kycData.kyc_state === 'pending' && (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-center space-x-4">
            <button
              onClick={handleApprove}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <CheckCircleIcon className="h-4 w-4 mr-2" />
              Approve KYC
            </button>
            <button
              onClick={() => setShowRejectModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <XCircleIcon className="h-4 w-4 mr-2" />
              Reject KYC
            </button>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Reject KYC Application</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Rejection *
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Please provide a reason for rejection..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionReason('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={!rejectionReason.trim()}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KYCNewPage;

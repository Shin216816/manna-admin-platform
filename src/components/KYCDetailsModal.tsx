import React, { useState } from 'react';
import { 
  XMarkIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  DocumentIcon,
  DocumentCheckIcon,
  XMarkIcon as DocumentXMarkIcon,
  DocumentMagnifyingGlassIcon,
  UserIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  CalendarIcon,
  FlagIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon,
  PlusIcon,
  MinusIcon,
  EyeIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';

interface KYCDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  churchDetails: any;
  onApprove: (churchId: number, notes?: string) => void;
  onReject: (churchId: number, reason: string, notes?: string) => void;
  onRequestInfo: (churchId: number, requiredInfo: string, notes?: string) => void;
  onApproveDocument: (churchId: number, docType: string, notes?: string) => void;
  onRejectDocument: (churchId: number, docType: string, reason: string, notes?: string) => void;
  onAddDocumentNotes: (churchId: number, docType: string, notes: string) => void;
}

const KYCDetailsModal: React.FC<KYCDetailsModalProps> = ({
  isOpen,
  onClose,
  churchDetails,
  onApprove,
  onReject,
  onRequestInfo,
  onApproveDocument,
  onRejectDocument,
  onAddDocumentNotes,
}) => {
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRequestInfoModal, setShowRequestInfoModal] = useState(false);
  const [showDocumentApprovalModal, setShowDocumentApprovalModal] = useState(false);
  const [showDocumentRejectionModal, setShowDocumentRejectionModal] = useState(false);
  const [showDocumentNotesModal, setShowDocumentNotesModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{type: string, name: string} | null>(null);
  
  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionNotes, setRejectionNotes] = useState('');
  const [requiredInfo, setRequiredInfo] = useState('');
  const [requestNotes, setRequestNotes] = useState('');
  const [documentNotes, setDocumentNotes] = useState('');
  const [documentRejectionReason, setDocumentRejectionReason] = useState('');
  const [documentApprovalNotes, setDocumentApprovalNotes] = useState('');

  if (!isOpen || !churchDetails) return null;

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'needs_info': return 'bg-blue-100 text-blue-800';
      case 'flagged': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDocumentStatusColor = (status: string) => {
    switch (status) {
      case 'pending_review': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewDocument = (docType: string, url: string) => {
    if (url) {
      // Open document in new tab
      window.open(url, '_blank');
    }
  };

  const handleApproveKYC = () => {
    onApprove(churchDetails.church_id, approvalNotes);
    setApprovalNotes('');
    setShowApprovalModal(false);
  };

  const handleRejectKYC = () => {
    onReject(churchDetails.church_id, rejectionReason, rejectionNotes);
    setRejectionReason('');
    setRejectionNotes('');
    setShowRejectModal(false);
  };

  const handleRequestInfo = () => {
    onRequestInfo(churchDetails.church_id, requiredInfo, requestNotes);
    setRequiredInfo('');
    setRequestNotes('');
    setShowRequestInfoModal(false);
  };

  const handleApproveDocument = () => {
    if (selectedDocument) {
      onApproveDocument(churchDetails.church_id, selectedDocument.type, documentApprovalNotes);
      setDocumentApprovalNotes('');
      setShowDocumentApprovalModal(false);
      setSelectedDocument(null);
    }
  };

  const handleRejectDocument = () => {
    if (selectedDocument) {
      onRejectDocument(churchDetails.church_id, selectedDocument.type, documentRejectionReason, documentNotes);
      setDocumentRejectionReason('');
      setDocumentNotes('');
      setShowDocumentRejectionModal(false);
      setSelectedDocument(null);
    }
  };

  const handleAddDocumentNotes = () => {
    if (selectedDocument) {
      onAddDocumentNotes(churchDetails.church_id, selectedDocument.type, documentNotes);
      setDocumentNotes('');
      setShowDocumentNotesModal(false);
      setSelectedDocument(null);
    }
  };

  const clearModalStates = () => {
    setApprovalNotes('');
    setRejectionReason('');
    setRejectionNotes('');
    setRequiredInfo('');
    setRequestNotes('');
    setDocumentNotes('');
    setDocumentRejectionReason('');
    setDocumentApprovalNotes('');
    setSelectedDocument(null);
  };

  const handleClose = () => {
    clearModalStates();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-6xl sm:w-full">
          <div className="bg-white">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <BuildingOfficeIcon className="w-8 h-8 text-blue-600 mr-3" />
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {churchDetails.church_name || churchDetails.legal_name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      KYC Application Details
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="px-6 py-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Church Information */}
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                      <BuildingOfficeIcon className="w-5 h-5 mr-2" />
                      Church Information
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">Legal Name:</span>
                        <span className="text-sm text-gray-900">{churchDetails.legal_name || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">EIN:</span>
                        <span className="text-sm text-gray-900">{churchDetails.ein || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">Website:</span>
                        <span className="text-sm text-gray-900">{churchDetails.website || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">Phone:</span>
                        <span className="text-sm text-gray-900">{churchDetails.phone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">Email:</span>
                        <span className="text-sm text-gray-900">{churchDetails.email || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">Primary Purpose:</span>
                        <span className="text-sm text-gray-900">{churchDetails.primary_purpose || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Address Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                      <MapPinIcon className="w-5 h-5 mr-2" />
                      Address
                    </h4>
                    <div className="space-y-2">
                      <div className="text-sm text-gray-900">
                        {churchDetails.address_line_1 || 'N/A'}
                      </div>
                      {churchDetails.address_line_2 && (
                        <div className="text-sm text-gray-900">
                          {churchDetails.address_line_2}
                        </div>
                      )}
                      <div className="text-sm text-gray-900">
                        {churchDetails.city}, {churchDetails.state} {churchDetails.zip_code}
                      </div>
                      <div className="text-sm text-gray-900">
                        {churchDetails.country}
                      </div>
                    </div>
                  </div>

                  {/* KYC Status */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                      <ShieldCheckIcon className="w-5 h-5 mr-2" />
                      KYC Status
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">Status:</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(churchDetails.kyc_status)}`}>
                          {churchDetails.kyc_status?.replace(/_/g, ' ').toUpperCase() || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-500">Submitted:</span>
                        <span className="text-sm text-gray-900">{formatDate(churchDetails.submitted_at)}</span>
                      </div>
                      {churchDetails.kyc_approved_at && (
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-gray-500">Approved:</span>
                          <span className="text-sm text-gray-900">{formatDate(churchDetails.kyc_approved_at)}</span>
                        </div>
                      )}
                      {churchDetails.kyc_rejected_at && (
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-gray-500">Rejected:</span>
                          <span className="text-sm text-gray-900">{formatDate(churchDetails.kyc_rejected_at)}</span>
                        </div>
                      )}
                      {churchDetails.kyc_rejection_reason && (
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-gray-500">Rejection Reason:</span>
                          <span className="text-sm text-red-600">{churchDetails.kyc_rejection_reason}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Beneficial Owners */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                      <UserIcon className="w-5 h-5 mr-2" />
                      Beneficial Owners ({churchDetails.beneficial_owners?.length || 0})
                    </h4>
                    <div className="space-y-3">
                      {churchDetails.beneficial_owners?.map((owner: any, index: number) => (
                        <div key={owner.id} className="border border-gray-200 rounded-lg p-3">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-sm font-medium text-gray-900">
                              {owner.full_name}
                            </span>
                            <span className="text-xs text-gray-500">{owner.title}</span>
                          </div>
                          <div className="text-xs text-gray-600 space-y-1">
                            <div>Email: {owner.email}</div>
                            <div>Phone: {owner.phone || 'N/A'}</div>
                            <div>Address: {owner.address_line_1}, {owner.city}, {owner.state}</div>
                            {owner.date_of_birth && (
                              <div>DOB: {formatDate(owner.date_of_birth)}</div>
                            )}
                            {owner.ssn && (
                              <div>SSN: ***-**-{owner.ssn.slice(-4)}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Attestations */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                      <CheckCircleIcon className="w-5 h-5 mr-2" />
                      Attestations
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(churchDetails.attestations || {}).map(([key, value]) => (
                        <div key={key} className="flex items-center">
                          {value ? (
                            <CheckCircleIcon className="w-4 h-4 text-green-600 mr-2" />
                          ) : (
                            <XCircleIcon className="w-4 h-4 text-red-600 mr-2" />
                          )}
                          <span className="text-sm text-gray-700">
                            {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Documents Section */}
              <div className="mt-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                    <DocumentIcon className="w-5 h-5 mr-2" />
                    Documents
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(churchDetails.documents || {}).map(([docType, url]) => {
                      const docStatus = churchDetails.document_status?.[docType]?.status || 'pending_review';
                      const docNotes = churchDetails.document_notes?.[docType];
                      
                      return (
                        <div key={docType} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h5 className="text-sm font-medium text-gray-900">
                              {docType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </h5>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDocumentStatusColor(docStatus)}`}>
                              {docStatus.replace(/_/g, ' ').toUpperCase()}
                            </span>
                          </div>
                          
                          {url && typeof url === 'string' ? (
                            <div className="space-y-2">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleViewDocument(docType, url)}
                                  className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-600 bg-blue-100 rounded hover:bg-blue-200"
                                >
                                  <EyeIcon className="w-3 h-3 mr-1" />
                                  View
                                </button>
                              </div>
                              
                              {docStatus === 'pending_review' && (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => {
                                      setSelectedDocument({ type: docType, name: docType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) });
                                      setShowDocumentApprovalModal(true);
                                    }}
                                    className="inline-flex items-center px-2 py-1 text-xs font-medium text-green-600 bg-green-100 rounded hover:bg-green-200"
                                  >
                                    <DocumentCheckIcon className="w-3 h-3 mr-1" />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedDocument({ type: docType, name: docType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) });
                                      setShowDocumentRejectionModal(true);
                                    }}
                                    className="inline-flex items-center px-2 py-1 text-xs font-medium text-red-600 bg-red-100 rounded hover:bg-red-200"
                                  >
                                    <DocumentXMarkIcon className="w-3 h-3 mr-1" />
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => {
                                      setSelectedDocument({ type: docType, name: docType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) });
                                      setShowDocumentNotesModal(true);
                                    }}
                                    className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-600 bg-blue-100 rounded hover:bg-blue-200"
                                  >
                                    <ChatBubbleLeftRightIcon className="w-3 h-3 mr-1" />
                                    Notes
                                  </button>
                                </div>
                              )}
                              
                              {docNotes && (
                                <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-800">
                                  <strong>Notes:</strong> {docNotes}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500">No document uploaded</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex space-x-3">
                  {churchDetails.kyc_status === 'pending' && (
                    <>
                      <button
                        onClick={() => setShowApprovalModal(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                      >
                        <CheckCircleIcon className="w-4 h-4 mr-2" />
                        Approve KYC
                      </button>
                      <button
                        onClick={() => setShowRejectModal(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <XCircleIcon className="w-4 h-4 mr-2" />
                        Reject KYC
                      </button>
                    </>
                  )}
                  
                  {churchDetails.kyc_status === 'pending' && (
                    <button
                      onClick={() => setShowRequestInfoModal(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <InformationCircleIcon className="w-4 h-4 mr-2" />
                      Request Info
                    </button>
                  )}
                </div>
                
                <button
                  onClick={handleClose}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Approval Modal */}
      {showApprovalModal && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Approve KYC Application</h3>
                <textarea
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  placeholder="Optional approval notes..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
                <div className="mt-4 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowApprovalModal(false)}
                    className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApproveKYC}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    Approve
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Reject KYC Application</h3>
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Rejection reason (required)"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 mb-3"
                />
                <textarea
                  value={rejectionNotes}
                  onChange={(e) => setRejectionNotes(e.target.value)}
                  placeholder="Optional rejection notes..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
                <div className="mt-4 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowRejectModal(false)}
                    className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRejectKYC}
                    disabled={!rejectionReason.trim()}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Info Modal */}
      {showRequestInfoModal && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Request Additional Information</h3>
                <textarea
                  value={requiredInfo}
                  onChange={(e) => setRequiredInfo(e.target.value)}
                  placeholder="Describe what additional information is required..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 mb-3"
                  rows={3}
                />
                <textarea
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder="Optional notes..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={2}
                />
                <div className="mt-4 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowRequestInfoModal(false)}
                    className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRequestInfo}
                    disabled={!requiredInfo.trim()}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                  >
                    Request Info
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Approval Modal */}
      {showDocumentApprovalModal && selectedDocument && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Approve {selectedDocument.name}</h3>
                <textarea
                  value={documentApprovalNotes}
                  onChange={(e) => setDocumentApprovalNotes(e.target.value)}
                  placeholder="Optional approval notes..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
                <div className="mt-4 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowDocumentApprovalModal(false)}
                    className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApproveDocument}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    Approve Document
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Rejection Modal */}
      {showDocumentRejectionModal && selectedDocument && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Reject {selectedDocument.name}</h3>
                <input
                  type="text"
                  value={documentRejectionReason}
                  onChange={(e) => setDocumentRejectionReason(e.target.value)}
                  placeholder="Rejection reason (required)"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 mb-3"
                />
                <textarea
                  value={documentNotes}
                  onChange={(e) => setDocumentNotes(e.target.value)}
                  placeholder="Optional notes..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
                <div className="mt-4 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowDocumentRejectionModal(false)}
                    className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRejectDocument}
                    disabled={!documentRejectionReason.trim()}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject Document
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Notes Modal */}
      {showDocumentNotesModal && selectedDocument && (
        <div className="fixed inset-0 z-60 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add Notes to {selectedDocument.name}</h3>
                <textarea
                  value={documentNotes}
                  onChange={(e) => setDocumentNotes(e.target.value)}
                  placeholder="Enter notes for this document..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={4}
                />
                <div className="mt-4 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowDocumentNotesModal(false)}
                    className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddDocumentNotes}
                    disabled={!documentNotes.trim()}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                  >
                    Add Notes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KYCDetailsModal;

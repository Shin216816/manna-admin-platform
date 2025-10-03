import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  useGetKYCDocumentsQuery, 
  useGetChurchDetailsQuery,
  useApproveDocumentMutation, 
  useRejectDocumentMutation, 
  useRequestDocumentsMutation, 
  useAddDocumentNotesMutation 
} from '../store/services/api';
import { 
  DocumentTextIcon, 
  EyeIcon,
  ArrowDownTrayIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChatBubbleLeftIcon,
  PlusIcon,
  ArrowLeftIcon,
  BuildingOfficeIcon,
  UserIcon,
  CalendarIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

const ChurchKYCDocumentsPage: React.FC = () => {
  const { churchId } = useParams<{ churchId: string }>();
  const navigate = useNavigate();
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [notes, setNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [requestedDocuments, setRequestedDocuments] = useState<string[]>([]);

  const { data: documentsResponse, isLoading: documentsLoading, error: documentsError, refetch: refetchDocuments } = useGetKYCDocumentsQuery(
    { id: parseInt(churchId!) },
    { skip: !churchId }
  );

  const { data: churchResponse, isLoading: churchLoading, error: churchError } = useGetChurchDetailsQuery(
    { id: parseInt(churchId!) },
    { skip: !churchId }
  );

  const [approveDocument] = useApproveDocumentMutation();
  const [rejectDocument] = useRejectDocumentMutation();
  const [requestDocuments] = useRequestDocumentsMutation();
  const [addDocumentNotes] = useAddDocumentNotesMutation();

  const documents = documentsResponse?.data?.documents || [];
  const church = churchResponse?.data;

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const handleViewDocument = (url: string) => {
    const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';
    const fullUrl = `${baseUrl}${url}`;
    window.open(fullUrl, '_blank');
  };

  const handleApproveDocument = async (documentType: string, notes?: string) => {
    try {
      await approveDocument({ church_id: parseInt(churchId!), document_type: documentType, notes }).unwrap();
      setSelectedDocument(null);
      refetchDocuments();
    } catch (error: any) {
      console.error('Failed to approve document:', error);
    }
  };

  const handleRejectDocument = async (documentType: string, reason: string, notes?: string) => {
    try {
      await rejectDocument({ church_id: parseInt(churchId!), document_type: documentType, reason, notes }).unwrap();
      setSelectedDocument(null);
      setRejectionReason('');
      refetchDocuments();
    } catch (error: any) {
      console.error('Failed to reject document:', error);
    }
  };

  const handleAddNotes = async (documentType: string, notes: string) => {
    try {
      await addDocumentNotes({ church_id: parseInt(churchId!), document_type: documentType, notes }).unwrap();
      setShowNotesModal(false);
      setNotes('');
      setSelectedDocument(null);
      refetchDocuments();
    } catch (error: any) {
      console.error('Failed to add notes:', error);
    }
  };

  const handleRequestDocuments = async (requiredDocuments: string[], notes?: string) => {
    try {
      await requestDocuments({ church_id: parseInt(churchId!), required_documents: requiredDocuments, notes }).unwrap();
      setShowRequestModal(false);
      setRequestedDocuments([]);
    } catch (error: any) {
      console.error('Failed to request documents:', error);
    }
  };

  const getDocumentStatus = (doc: any) => {
    return doc.status || 'pending';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-600 bg-green-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'pending':
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'articles_of_incorporation':
        return 'AI';
      case 'tax_exempt_letter':
        return 'IL';
      case 'bank_statement':
        return 'BS';
      case 'board_resolution':
        return 'BR';
      default:
        return '?';
    }
  };

  const getDocumentName = (type: string) => {
    switch (type) {
      case 'articles_of_incorporation':
        return 'Articles of Incorporation';
      case 'tax_exempt_letter':
        return 'IRS Tax Exempt Letter';
      case 'bank_statement':
        return 'Bank Statement';
      case 'board_resolution':
        return 'Board Resolution';
      default:
        return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  if (churchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading church information...</div>
      </div>
    );
  }

  if (churchError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Error loading church information. Please try again.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/kyc')}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Back to KYC
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Church KYC Documents</h1>
              <p className="text-gray-600">Review and manage KYC documents for {church?.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Church Information */}
      {church && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Church Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{church.name}</p>
                <p className="text-sm text-gray-500">Church Name</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <EnvelopeIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{church.email}</p>
                <p className="text-sm text-gray-500">Email</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <PhoneIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{church.phone || 'N/A'}</p>
                <p className="text-sm text-gray-500">Phone</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <MapPinIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {church.address_line_1}, {church.city}, {church.state} {church.zip_code}
                </p>
                <p className="text-sm text-gray-500">Address</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <CalendarIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {church.kyc_submitted_at ? formatDate(church.kyc_submitted_at) : 'Not Submitted'}
                </p>
                <p className="text-sm text-gray-500">KYC Submitted</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <DocumentTextIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{church.kyc_status || 'Not Submitted'}</p>
                <p className="text-sm text-gray-500">KYC Status</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KYC Documents */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">KYC Documents</h2>
            <button
              onClick={() => setShowRequestModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Request Documents
            </button>
          </div>
        </div>

        {documentsLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Loading documents...</div>
          </div>
        )}

        {documentsError && (
          <div className="flex items-center justify-center py-12">
            <div className="text-red-500">Error loading documents. Please try again.</div>
          </div>
        )}

        {!documentsLoading && !documentsError && (
          <div className="p-6">
            {documents.length === 0 ? (
              <div className="text-center py-12">
                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No documents found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  No KYC documents have been uploaded for this church.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-sm text-gray-600 mb-4">
                  Total documents: {documents.length}
                </div>
                {documents.map((doc: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-6 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0 h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-lg font-semibold text-gray-600">{getDocumentIcon(doc.type)}</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">
                          {getDocumentName(doc.type)}
                        </h4>
                        <p className="text-xs text-gray-500">
                          Uploaded: {formatDate(doc.uploaded_at)}
                        </p>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(getDocumentStatus(doc))}`}>
                          {getDocumentStatus(doc)}
                        </span>
                        {doc.notes && (
                          <p className="text-xs text-gray-600 mt-1">
                            Notes: {doc.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {doc.url ? (
                        <>
                          <button
                            onClick={() => handleViewDocument(doc.url)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            title="View document"
                          >
                            <EyeIcon className="w-4 h-4 mr-1" />
                            View
                          </button>
                        </>
                      ) : (
                        <span className="text-red-600 text-sm">Not uploaded</span>
                      )}
                      <button
                        onClick={() => {
                          setSelectedDocument(doc);
                          setShowNotesModal(true);
                        }}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        title="Add notes"
                      >
                        <ChatBubbleLeftIcon className="w-4 h-4 mr-1" />
                        Notes
                      </button>
                      {doc.url && getDocumentStatus(doc) === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveDocument(doc.type)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            title="Approve document"
                          >
                            <CheckCircleIcon className="w-4 h-4 mr-1" />
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setSelectedDocument(doc);
                              setRejectionReason('');
                            }}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            title="Reject document"
                          >
                            <XCircleIcon className="w-4 h-4 mr-1" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Notes Modal */}
      {showNotesModal && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Add Notes - {getDocumentName(selectedDocument.type)}
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
              rows={4}
              placeholder="Enter notes for this document..."
            />
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowNotesModal(false);
                  setNotes('');
                  setSelectedDocument(null);
                }}
                className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAddNotes(selectedDocument.type, notes)}
                className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {selectedDocument && !showNotesModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Reject Document - {getDocumentName(selectedDocument.type)}
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Rejection
              </label>
              <input
                type="text"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="Enter reason for rejection..."
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
                rows={3}
                placeholder="Enter additional notes..."
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setSelectedDocument(null);
                  setRejectionReason('');
                  setNotes('');
                }}
                className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRejectDocument(selectedDocument.type, rejectionReason, notes)}
                disabled={!rejectionReason.trim()}
                className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-400"
              >
                Reject Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Documents Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Request Additional Documents
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Required Documents
              </label>
              <div className="space-y-2">
                {['Articles of Incorporation', 'IRS Tax Exempt Letter', 'Bank Statement', 'Board Resolution', 'Other'].map((docType) => (
                  <label key={docType} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={requestedDocuments.includes(docType)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setRequestedDocuments([...requestedDocuments, docType]);
                        } else {
                          setRequestedDocuments(requestedDocuments.filter(d => d !== docType));
                        }
                      }}
                      className="mr-2"
                    />
                    {docType}
                  </label>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
                rows={3}
                placeholder="Enter notes for the church..."
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowRequestModal(false);
                  setRequestedDocuments([]);
                  setNotes('');
                }}
                className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRequestDocuments(requestedDocuments, notes)}
                disabled={requestedDocuments.length === 0}
                className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChurchKYCDocumentsPage;

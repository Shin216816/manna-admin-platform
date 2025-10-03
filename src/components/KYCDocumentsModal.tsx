import React, { useState } from 'react';
import { 
  useGetKYCDocumentsQuery, 
  useApproveDocumentMutation, 
  useRejectDocumentMutation, 
  useRequestDocumentsMutation, 
  useAddDocumentNotesMutation 
} from '../store/services/api';
import { 
  XMarkIcon, 
  DocumentTextIcon, 
  EyeIcon,
  ArrowDownTrayIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChatBubbleLeftIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

interface KYCDocumentsModalProps {
  churchId: number;
  churchName: string;
  isOpen: boolean;
  onClose: () => void;
}

const KYCDocumentsModal: React.FC<KYCDocumentsModalProps> = ({
  churchId,
  churchName,
  isOpen,
  onClose
}) => {
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [notes, setNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [requestedDocuments, setRequestedDocuments] = useState<string[]>([]);

  const { data: documentsResponse, isLoading, error } = useGetKYCDocumentsQuery(
    { id: churchId },
    { skip: !isOpen }
  );

  const [approveDocument] = useApproveDocumentMutation();
  const [rejectDocument] = useRejectDocumentMutation();
  const [requestDocuments] = useRequestDocumentsMutation();
  const [addDocumentNotes] = useAddDocumentNotesMutation();

  const documents = documentsResponse?.data?.documents || [];

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const handleViewDocument = (url: string) => {
    window.open(url, '_blank');
  };


  const handleApproveDocument = async (documentType: string, notes?: string) => {
    try {
      await approveDocument({ church_id: churchId, document_type: documentType, notes }).unwrap();
      setSelectedDocument(null);
    } catch (error: any) {
      console.error('Failed to approve document:', error);
    }
  };

  const handleRejectDocument = async (documentType: string, reason: string, notes?: string) => {
    try {
      await rejectDocument({ church_id: churchId, document_type: documentType, reason, notes }).unwrap();
      setSelectedDocument(null);
      setRejectionReason('');
    } catch (error: any) {
      console.error('Failed to reject document:', error);
    }
  };

  const handleAddNotes = async (documentType: string, notes: string) => {
    try {
      await addDocumentNotes({ church_id: churchId, document_type: documentType, notes }).unwrap();
      setShowNotesModal(false);
      setNotes('');
      setSelectedDocument(null);
    } catch (error: any) {
      console.error('Failed to add notes:', error);
    }
  };

  const handleRequestDocuments = async (requiredDocuments: string[], notes?: string) => {
    try {
      await requestDocuments({ church_id: churchId, required_documents: requiredDocuments, notes }).unwrap();
      setShowRequestModal(false);
      setRequestedDocuments([]);
    } catch (error: any) {
      console.error('Failed to request documents:', error);
    }
  };

  const getDocumentStatus = (doc: any) => {
    // This would come from the backend document_status field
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
      case 'irs_letter':
        return 'IL';
      case 'bank_statement':
        return 'BS';
      case 'board_resolution':
        return 'BR';
      default:
        return '?';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            KYC Documents - {churchName}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading documents...</div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center py-8">
            <div className="text-red-500">Error loading documents. Please try again.</div>
          </div>
        )}

        {!isLoading && !error && (
          <div className="space-y-4">
            {documents.length === 0 ? (
              <div className="text-center py-8">
                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No documents found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  No KYC documents have been uploaded for this church.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-sm text-gray-600 mb-4">
                  Total documents: {documents.length}
                </div>
                {documents.map((doc: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getDocumentIcon(doc.type)}</span>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">
                          {doc.name}
                        </h4>
                        <p className="text-xs text-gray-500">
                          Uploaded: {formatDate(doc.uploaded_at)}
                        </p>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(getDocumentStatus(doc))}`}>
                          {getDocumentStatus(doc)}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {doc.url ? (
                        <>
                          <button
                            onClick={() => handleViewDocument(doc.url)}
                            className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            title="View document"
                          >
                            <EyeIcon className="w-3 h-3 mr-1" />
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
                        className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-purple-700 bg-purple-100 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        title="Add notes"
                      >
                        <ChatBubbleLeftIcon className="w-3 h-3 mr-1" />
                        Notes
                      </button>
                      {doc.url && (
                        <>
                          <button
                            onClick={() => handleApproveDocument(doc.type)}
                            className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            title="Approve document"
                          >
                            <CheckCircleIcon className="w-3 h-3 mr-1" />
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setSelectedDocument(doc);
                              setRejectionReason('');
                            }}
                            className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            title="Reject document"
                          >
                            <XCircleIcon className="w-3 h-3 mr-1" />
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

        <div className="mt-6 flex justify-between">
          <button
            onClick={() => setShowRequestModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Request Documents
          </button>
          <button
            onClick={onClose}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Close
          </button>
        </div>
      </div>

      {/* Notes Modal */}
      {showNotesModal && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Add Notes - {selectedDocument.name}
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
              Reject Document - {selectedDocument.name}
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
                {['Articles of Incorporation', 'IRS Letter', 'Bank Statement', 'Board Resolution', 'Other'].map((docType) => (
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

export default KYCDocumentsModal;

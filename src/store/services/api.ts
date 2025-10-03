import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../index';

// Create a custom base query; for admin we persist auth until logout (no auto logout on 401 due to idle)
const baseQuery = fetchBaseQuery({
  baseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api/v1',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  let result = await baseQuery(args, api, extraOptions);

  // Do not auto-logout admin on a single 401 (could be transient). Keep session until explicit logout.
  // Optionally, we could trigger a token revalidation here.

  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Church', 'User', 'Analytics', 'KYC', 'Payout', 'Referral', 'Auth', 'System'],
  endpoints: (builder) => ({
    // Auth endpoints
    loginAdmin: builder.mutation<any, { email: string; password: string }>({
      query: (credentials) => ({
        url: '/admin/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    
    logoutAdmin: builder.mutation<void, void>({
      query: () => ({
        url: '/admin/logout',
        method: 'POST',
      }),
    }),

    validateToken: builder.query<any, void>({
      query: () => '/admin/profile',
      providesTags: ['Auth'],
    }),

    registerAdmin: builder.mutation<any, {
      first_name: string;
      last_name: string;
      email: string;
      password: string;
      confirm_password: string;
      invitation_code: string;
    }>({
      query: (data) => ({
        url: '/admin/register',
        method: 'POST',
        body: data,
      }),
    }),

    validateInvitation: builder.mutation<any, { invitation_code: string }>({
      query: (data) => ({
        url: '/admin/validate-invitation',
        method: 'POST',
        body: data,
      }),
    }),

    // Church endpoints
    getChurches: builder.query<any, { page?: number; limit?: number; status?: string }>({
      query: (params) => ({
        url: '/admin/churches/list',
        params: {
          status_filter: params.status,
          limit: params.limit,
          offset: params.page ? (params.page - 1) * (params.limit || 20) : 0
        },
      }),
      providesTags: ['Church'],
    }),

    // Enhanced church search with advanced filtering
    searchChurches: builder.mutation<any, {
      search_term?: string;
      status_filter?: string;
      kyc_status_filter?: string;
      date_from?: string;
      date_to?: string;
      revenue_min?: number;
      revenue_max?: number;
      member_count_min?: number;
      member_count_max?: number;
      sort_by?: string;
      sort_order?: string;
      page?: number;
      limit?: number;
    }>({
      query: (searchParams) => ({
        url: '/admin/churches/search',
        method: 'POST',
        body: searchParams,
      }),
      invalidatesTags: ['Church'],
    }),

    getChurchDetails: builder.query<any, { id: number }>({
      query: ({ id }) => `/admin/churches/${id}`,
      providesTags: (result, error, { id }) => [{ type: 'Church', id }],
    }),

    getChurchAnalytics: builder.query<any, { church_id: number; start_date?: string; end_date?: string }>({
      query: ({ church_id, start_date, end_date }) => ({
        url: `/admin/churches/${church_id}/analytics`,
        params: {
          start_date,
          end_date
        },
      }),
      providesTags: (result, error, { church_id }) => [{ type: 'Church', id: church_id }],
    }),

    updateChurchStatus: builder.mutation<any, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `/admin/churches/${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Church', id }, 'Church'],
    }),

    approveChurchKYC: builder.mutation<any, { id: number; data: { notes?: string } }>({
      query: ({ id, data }) => ({
        url: `/admin/churches/${id}/kyc/approve`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Church', id }, 'KYC'],
    }),

    rejectChurchKYC: builder.mutation<any, { id: number; data: { reason?: string; notes?: string } }>({
      query: ({ id, data }) => ({
        url: `/admin/churches/${id}/kyc/reject`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Church', id }, 'KYC'],
    }),

    updateChurchProfile: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/admin/churches/${id}/profile`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Church', id }, 'Church'],
    }),

    // User endpoints
    getUsers: builder.query<any, { page?: number; limit?: number; role?: string; search?: string }>({
      query: (params) => ({
        url: '/admin/users/list',
        params: {
          limit: params.limit,
          offset: params.page ? (params.page - 1) * (params.limit || 20) : 0,
          search: params.search || ""
        },
      }),
      providesTags: ['User'],
    }),

    getUserDetails: builder.query<any, { id: number }>({
      query: ({ id }) => `/admin/users/${id}`,
      providesTags: (result, error, { id }) => [{ type: 'User', id }],
    }),

    getUserAnalytics: builder.query<any, { id: number; start_date?: string; end_date?: string }>({
      query: ({ id, start_date, end_date }) => ({
        url: `/admin/users/${id}/analytics`,
        params: {
          start_date,
          end_date
        },
      }),
      providesTags: (result, error, { id }) => [{ type: 'User', id }],
    }),

    getUserDonations: builder.query<any, { id: number; page?: number; limit?: number }>({
      query: ({ id, page, limit }) => ({
        url: `/admin/users/${id}/donations`,
        params: {
          page,
          limit
        },
      }),
      providesTags: (result, error, { id }) => [{ type: 'User', id }],
    }),

    getUserActivity: builder.query<any, { id: number }>({
      query: ({ id }) => `/admin/users/${id}/activity`,
      providesTags: (result, error, { id }) => [{ type: 'User', id }],
    }),

    updateUserStatus: builder.mutation<any, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `/admin/users/${id}/status`,
        method: 'PUT',
        body: { is_active: status === 'active' },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }, 'User'],
    }),

    // Analytics endpoints
    getAnalytics: builder.query<any, { period?: string; start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getPlatformAnalytics: builder.query<any, { period?: string; start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getRevenueAnalytics: builder.query<any, { period?: string; start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/revenue',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getUserGrowthAnalytics: builder.query<any, { period?: string; start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/user-growth',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getChurchGrowthAnalytics: builder.query<any, { period?: string; start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/church-growth',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getDonationAnalytics: builder.query<any, { period?: string; start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/donations',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getSystemHealthAnalytics: builder.query<any, void>({
      query: () => '/admin/analytics/system-health',
      providesTags: ['Analytics'],
    }),

    getOperationalAnalytics: builder.query<any, void>({
      query: () => '/admin/analytics/operational',
      providesTags: ['Analytics'],
    }),

    getComprehensiveAnalytics: builder.query<any, { start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/comprehensive',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getFinancialDetailed: builder.query<any, { start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/analytics/financial-detailed',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getChurchAnalyticsDetails: builder.query<any, { church_id: number; start_date?: string; end_date?: string }>({
      query: ({ church_id, start_date, end_date }) => ({
        url: `/admin/churches/${church_id}/analytics`,
        params: {
          start_date,
          end_date
        },
      }),
      providesTags: (result, error, { church_id }) => [{ type: 'Church', id: church_id }],
    }),

    // Comprehensive Dashboard endpoints
    getDashboardOverview: builder.query<any, { start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/dashboard/overview',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getRealtimeMetrics: builder.query<any, void>({
      query: () => '/admin/dashboard/realtime',
      providesTags: ['Analytics'],
    }),

    getPayoutManagement: builder.query<any, void>({
      query: () => '/admin/dashboard/payouts',
      providesTags: ['Payout'],
    }),

    getPayoutCountdown: builder.query<any, void>({
      query: () => '/admin/dashboard/payout-countdown',
      providesTags: ['Payout'],
    }),

    getDailyDonations: builder.query<any, { target_date?: string }>({
      query: (params) => ({
        url: '/admin/dashboard/daily-donations',
        params: {
          target_date: params.target_date
        }
      }),
      providesTags: ['Analytics'],
    }),

    getUpcomingDonors: builder.query<any, { days_ahead?: number }>({
      query: (params) => ({
        url: '/admin/dashboard/upcoming-donors',
        params: {
          days_ahead: params.days_ahead || 7
        }
      }),
      providesTags: ['Analytics'],
    }),

    getTomorrowDonors: builder.query<any, void>({
      query: () => '/admin/dashboard/tomorrow-donors',
      providesTags: ['Analytics'],
    }),

    getDonorAnalytics: builder.query<any, { start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/dashboard/donor-analytics',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getChurchPerformance: builder.query<any, { start_date?: string; end_date?: string }>({
      query: (params) => ({
        url: '/admin/dashboard/church-performance',
        params,
      }),
      providesTags: ['Analytics'],
    }),

    getDashboardSystemHealth: builder.query<any, void>({
      query: () => '/admin/dashboard/system-health',
      providesTags: ['System'],
    }),

    getSystemAlerts: builder.query<any, void>({
      query: () => '/admin/dashboard/alerts',
      providesTags: ['System'],
    }),

    getChurchMembers: builder.query<any, { church_id: number; page?: number; limit?: number }>({
      query: ({ church_id, page, limit }) => ({
        url: `/admin/churches/${church_id}/members`,
        params: {
          page,
          limit
        },
      }),
      providesTags: (result, error, { church_id }) => [{ type: 'Church', id: church_id }],
    }),

    getChurchDonations: builder.query<any, { church_id: number; page?: number; limit?: number }>({
      query: ({ church_id, page, limit }) => ({
        url: `/admin/churches/${church_id}/donations`,
        params: {
          page,
          limit
        },
      }),
      providesTags: (result, error, { church_id }) => [{ type: 'Church', id: church_id }],
    }),
    getChurchKYCDetails: builder.query<any, number>({
      query: (church_id) => `/admin/churches/${church_id}/kyc`,
      providesTags: (result, error, church_id) => [{ type: 'KYC', id: church_id }],
    }),

    // KYC endpoints
    getKYCPending: builder.query<any, { page?: number; limit?: number; status?: string; search?: string; sort_by?: string; sort_order?: string }>({
      query: (params) => ({
        url: '/admin/kyc-review/pending-kyc',
        params: {
          page: params.page,
          limit: params.limit,
          status: params.status || '',
          search: params.search || '',
          sort_by: params.sort_by || 'created_at',
          sort_order: params.sort_order || 'desc'
        },
      }),
      providesTags: ['KYC'],
    }),

    getKYCApplicationDetails: builder.query<any, number>({
      query: (churchId) => `/admin/kyc-review/kyc-submission/${churchId}`,
      providesTags: (result, error, churchId) => [{ type: 'KYC', id: churchId }],
    }),

    getKYCDetails: builder.query<any, { id: number }>({
      query: ({ id }) => `/admin/kyc-review/kyc-submission/${id}`,
      providesTags: (result, error, { id }) => [{ type: 'KYC', id }],
    }),

    getKYCDocuments: builder.query<any, { id: number }>({
      query: ({ id }) => `/admin/kyc-review/${id}/documents`,
      providesTags: (result, error, { id }) => [{ type: 'KYC', id }],
    }),

    getStripeAccountInfo: builder.query<any, { id: number }>({
      query: ({ id }) => `/admin/kyc-review/${id}/stripe`,
      providesTags: (result, error, { id }) => [{ type: 'KYC', id }],
    }),

    // Document management endpoints
    approveDocument: builder.mutation<any, { church_id: number; document_type: string; notes?: string }>({
      query: ({ church_id, document_type, notes }) => ({
        url: `/admin/kyc-review/${church_id}/documents/${document_type}/approve`,
        method: 'POST',
        body: { notes },
      }),
      invalidatesTags: (result, error, { church_id }) => [{ type: 'KYC', id: church_id }],
    }),

    rejectDocument: builder.mutation<any, { church_id: number; document_type: string; reason: string; notes?: string }>({
      query: ({ church_id, document_type, reason, notes }) => ({
        url: `/admin/kyc-review/${church_id}/documents/${document_type}/reject`,
        method: 'POST',
        body: { reason, notes },
      }),
      invalidatesTags: (result, error, { church_id }) => [{ type: 'KYC', id: church_id }],
    }),

    requestDocuments: builder.mutation<any, { church_id: number; required_documents: string[]; notes?: string }>({
      query: ({ church_id, required_documents, notes }) => ({
        url: `/admin/kyc-review/${church_id}/documents/request`,
        method: 'POST',
        body: { required_documents, notes },
      }),
      invalidatesTags: (result, error, { church_id }) => [{ type: 'KYC', id: church_id }],
    }),

    addDocumentNotes: builder.mutation<any, { church_id: number; document_type: string; notes: string }>({
      query: ({ church_id, document_type, notes }) => ({
        url: `/admin/kyc-review/${church_id}/documents/${document_type}/notes`,
        method: 'POST',
        body: { notes },
      }),
      invalidatesTags: (result, error, { church_id }) => [{ type: 'KYC', id: church_id }],
    }),

    approveKYC: builder.mutation<any, { church_id: number; notes?: string }>({
      query: ({ church_id, notes }) => ({
        url: `/admin/kyc-review/approve-kyc/${church_id}`,
        method: 'POST',
        body: { approval_notes: notes },
      }),
      invalidatesTags: ['KYC', 'Church'],
    }),

    rejectKYC: builder.mutation<any, { church_id: number; reason?: string; notes?: string }>({
      query: ({ church_id, reason, notes }) => ({
        url: `/admin/kyc-review/reject-kyc/${church_id}`,
        method: 'POST',
        body: { rejection_reason: reason, notes },
      }),
      invalidatesTags: ['KYC', 'Church'],
    }),

    requestKYCAdditionalInfo: builder.mutation<any, { church_id: number; required_info: string; notes?: string }>({
      query: ({ church_id, required_info, notes }) => ({
        url: `/admin/kyc-review/request-kyc-info/${church_id}`,
        method: 'POST',
        body: { info_request: required_info, notes },
      }),
      invalidatesTags: ['KYC', 'Church'],
    }),

    getKYCStatistics: builder.query<any, void>({
      query: () => '/admin/kyc-review/kyc-stats',
      providesTags: ['KYC'],
    }),

    // Add missing KYC endpoints
    getAllKYCDocuments: builder.query<any, number>({
      query: (churchId) => `/admin/kyc/${churchId}/documents`,
      providesTags: (result, error, churchId) => [{ type: 'KYC', id: churchId }],
    }),

    updateKYCNotes: builder.mutation<any, { church_id: number; notes: string }>({
      query: ({ church_id, notes }) => ({
        url: `/admin/kyc/${church_id}/notes`,
        method: 'POST',
        body: { notes },
      }),
      invalidatesTags: (result, error, { church_id }) => [{ type: 'KYC', id: church_id }, 'KYC'],
    }),

    getKYCDocumentMetadata: builder.query<any, { church_id: number; document_type: string }>({
      query: ({ church_id, document_type }) => `/admin/kyc/${church_id}/documents/${document_type}/metadata`,
      providesTags: (result, error, { church_id }) => [{ type: 'KYC', id: church_id }],
    }),

    requestKYCInfo: builder.mutation<any, { church_id: number; data: { required_info: string } }>({
      query: ({ church_id, data }) => ({
        url: `/admin/kyc/${church_id}/request-info`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['KYC', 'Church'],
    }),

    regenerateKYCLink: builder.mutation<any, { church_id: number }>({
      query: ({ church_id }) => ({
        url: `/admin/kyc/${church_id}/regenerate-link`,
        method: 'POST',
      }),
      invalidatesTags: ['KYC', 'Church'],
    }),

    // Enhanced KYC Management endpoints
    // Payout endpoints
    getPayouts: builder.query<any, { page?: number; limit?: number; status?: string }>({
      query: (params) => ({
        url: '/admin/payouts/',
        params,
      }),
      providesTags: ['Payout'],
    }),

    getPendingPayouts: builder.query<any, void>({
      query: () => '/admin/payouts/pending',
      providesTags: ['Payout'],
    }),

    getPayoutAnalytics: builder.query<any, { days?: number }>({
      query: (params) => ({
        url: '/admin/payouts/analytics',
        params,
      }),
      providesTags: ['Payout'],
    }),

    triggerChurchPayout: builder.mutation<any, { church_id: number }>({
      query: ({ church_id }) => ({
        url: `/admin/payouts/trigger/${church_id}`,
        method: 'POST',
      }),
      invalidatesTags: ['Payout'],
    }),

    retryFailedPayout: builder.mutation<any, { payout_id: number }>({
      query: ({ payout_id }) => ({
        url: `/admin/payouts/retry/${payout_id}`,
        method: 'POST',
      }),
      invalidatesTags: ['Payout'],
    }),

    // Referral endpoints
    getReferrals: builder.query<any, { page?: number; limit?: number }>({
      query: (params) => ({
        url: '/admin/referrals/',
        params,
      }),
      providesTags: ['Referral'],
    }),

    getReferralDetails: builder.query<any, { id: number }>({
      query: ({ id }) => `/admin/referrals/${id}`,
      providesTags: (result, error, { id }) => [{ type: 'Referral', id }],
    }),

    processReferralCommission: builder.mutation<any, { id: number; action: string }>({
      query: ({ id, action }) => ({
        url: `/admin/referrals/${id}/${action}`,
        method: 'POST',
      }),
      invalidatesTags: ['Referral'],
    }),

    // System endpoints
    getSystemStatus: builder.query<any, void>({
      query: () => '/admin/system/status',
      providesTags: ['System'],
    }),

    getSystemHealth: builder.query<any, void>({
      query: () => '/admin/system/health',
      providesTags: ['System'],
    }),

    getSystemPerformance: builder.query<any, void>({
      query: () => '/admin/system/performance',
      providesTags: ['System'],
    }),

    getSystemLogs: builder.query<any, { page?: number; limit?: number; level?: string }>({
      query: (params) => ({
        url: '/admin/system/logs',
        params,
      }),
      providesTags: ['System'],
    }),

    getAuditLogs: builder.query<any, { page?: number; limit?: number; church_id?: number }>({
      query: (params) => ({
        url: '/admin/kyc-review/audit-logs',
        params,
      }),
      providesTags: ['System'],
    }),
  }),
});

export const {
  useLoginAdminMutation,
  useLogoutAdminMutation,
  useValidateTokenQuery,
  useRegisterAdminMutation,
  useValidateInvitationMutation,
  useGetChurchesQuery,
  useGetChurchDetailsQuery,
  useGetChurchAnalyticsDetailsQuery,
  useGetChurchMembersQuery,
  useGetChurchDonationsQuery,
  useGetChurchKYCDetailsQuery,
  useUpdateChurchStatusMutation,
  useApproveChurchKYCMutation,
  useRejectChurchKYCMutation,
  useUpdateChurchProfileMutation,
  useGetUsersQuery,
  useGetUserDetailsQuery,
  useGetUserAnalyticsQuery,
  useGetUserDonationsQuery,
  useGetUserActivityQuery,
  useUpdateUserStatusMutation,
  useGetAnalyticsQuery,
  useGetPlatformAnalyticsQuery,
  useGetRevenueAnalyticsQuery,
  useGetUserGrowthAnalyticsQuery,
  useGetChurchGrowthAnalyticsQuery,
  useGetDonationAnalyticsQuery,
  useGetSystemHealthAnalyticsQuery,
  useGetOperationalAnalyticsQuery,
  useGetComprehensiveAnalyticsQuery,
  useGetFinancialDetailedQuery,
  useGetKYCPendingQuery,
  useGetKYCApplicationDetailsQuery,
  useGetKYCDetailsQuery,
  useGetKYCDocumentsQuery,
  useApproveDocumentMutation,
  useRejectDocumentMutation,
  useRequestDocumentsMutation,
  useAddDocumentNotesMutation,
  useApproveKYCMutation,
  useRejectKYCMutation,
  useRequestKYCInfoMutation,
  useRegenerateKYCLinkMutation,
  useGetKYCStatisticsQuery,
  useUpdateKYCNotesMutation,
  useGetKYCDocumentMetadataQuery,
  useRequestKYCAdditionalInfoMutation,
  useGetPayoutsQuery,
  useGetPendingPayoutsQuery,
  useGetPayoutAnalyticsQuery,
  useTriggerChurchPayoutMutation,
  useRetryFailedPayoutMutation,
  useGetReferralsQuery,
  useGetReferralDetailsQuery,
  useProcessReferralCommissionMutation,
  useGetSystemStatusQuery,
  useGetSystemPerformanceQuery,
  useGetSystemLogsQuery,
  useGetAuditLogsQuery,
  // Comprehensive Dashboard endpoints
  useSearchChurchesMutation,
  useGetDashboardOverviewQuery,
  useGetRealtimeMetricsQuery,
  useGetPayoutManagementQuery,
  useGetPayoutCountdownQuery,
  useGetDailyDonationsQuery,
  useGetUpcomingDonorsQuery,
  useGetTomorrowDonorsQuery,
  useGetDonorAnalyticsQuery,
  useGetChurchPerformanceQuery,
  useGetDashboardSystemHealthQuery,
  useGetSystemAlertsQuery,
} = api;


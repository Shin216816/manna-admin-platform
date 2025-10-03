import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

interface Church {
  id: number;
  name: string;
  email: string;
  phone: string;
  kyc_state: string;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  stripe_account_id?: string;
  created_at: string;
  updated_at: string;
  verified_at?: string;
  requirements_count: number;
  recent_activity: Array<{
    action: string;
    details: any;
    created_at: string;
  }>;
}

interface KYCConfirmationState {
  churches: Church[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  loading: boolean;
  error: string | null;
  selectedChurch: Church | null;
}

const initialState: KYCConfirmationState = {
  churches: [],
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  },
  loading: false,
  error: null,
  selectedChurch: null,
};

export const fetchConfirmationQueue = createAsyncThunk(
  'kycConfirmation/fetchConfirmationQueue',
  async ({ page = 1, limit = 20 }: { page?: number; limit?: number }) => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await fetch(`/api/v1/admin/kyc-new/confirmation-queue?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch confirmation queue');
    }

    const data = await response.json();
    return data.data;
  }
);

export const approveKYC = createAsyncThunk(
  'kycConfirmation/approveKYC',
  async ({ churchId, approvalNotes }: { churchId: number; approvalNotes: string }) => {
    const response = await fetch(`/api/v1/admin/kyc-new/${churchId}/approve`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ approval_notes: approvalNotes }),
    });

    if (!response.ok) {
      throw new Error('Failed to approve KYC');
    }

    const data = await response.json();
    return data.data;
  }
);

export const rejectKYC = createAsyncThunk(
  'kycConfirmation/rejectKYC',
  async ({ churchId, rejectionReason }: { churchId: number; rejectionReason: string }) => {
    const response = await fetch(`/api/v1/admin/kyc-new/${churchId}/reject`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rejection_reason: rejectionReason }),
    });

    if (!response.ok) {
      throw new Error('Failed to reject KYC');
    }

    const data = await response.json();
    return data.data;
  }
);

export const requestKYCInfo = createAsyncThunk(
  'kycConfirmation/requestKYCInfo',
  async ({ churchId, requiredInfo }: { churchId: number; requiredInfo: string }) => {
    const response = await fetch(`/api/v1/admin/kyc-new/${churchId}/request-info`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ required_info: requiredInfo }),
    });

    if (!response.ok) {
      throw new Error('Failed to request information');
    }

    const data = await response.json();
    return data.data;
  }
);

const kycConfirmationSlice = createSlice({
  name: 'kycConfirmation',
  initialState,
  reducers: {
    setSelectedChurch: (state, action: PayloadAction<Church | null>) => {
      state.selectedChurch = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch confirmation queue
      .addCase(fetchConfirmationQueue.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchConfirmationQueue.fulfilled, (state, action) => {
        state.loading = false;
        state.churches = action.payload.churches;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchConfirmationQueue.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch confirmation queue';
      })
      // Approve KYC
      .addCase(approveKYC.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(approveKYC.fulfilled, (state, action) => {
        state.loading = false;
        // Remove the approved church from the queue
        state.churches = state.churches.filter(church => church.id !== action.payload.church_id);
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      .addCase(approveKYC.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to approve KYC';
      })
      // Reject KYC
      .addCase(rejectKYC.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(rejectKYC.fulfilled, (state, action) => {
        state.loading = false;
        // Remove the rejected church from the queue
        state.churches = state.churches.filter(church => church.id !== action.payload.church_id);
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      .addCase(rejectKYC.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to reject KYC';
      })
      // Request KYC info
      .addCase(requestKYCInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(requestKYCInfo.fulfilled, (state, action) => {
        state.loading = false;
        // Update the church state in the queue
        const churchIndex = state.churches.findIndex(church => church.id === action.payload.church_id);
        if (churchIndex !== -1) {
          state.churches[churchIndex].kyc_state = action.payload.new_state;
        }
      })
      .addCase(requestKYCInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to request information';
      });
  },
});

export const { setSelectedChurch, clearError } = kycConfirmationSlice.actions;
export default kycConfirmationSlice.reducer;

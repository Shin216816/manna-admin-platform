import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Church {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  status: string;
  is_active: boolean;
  kyc_status: string;
  stripe_account_id: string | null;
  referral_code: string;
  created_at: string;
  updated_at: string;
  admin: {
    id: number;
    email: string;
    name: string;
  };
  metrics?: {
    member_count: number;
    active_donors: number;
    total_revenue: number;
    this_month_revenue: number;
    donation_count: number;
    performance_score: number;
  };
  stats?: {
    member_count: number;
    total_donations: number;
  };
}

export interface ChurchSearchParams {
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
}

export interface ChurchSearchResponse {
  churches: Church[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  filters_applied?: ChurchSearchParams;
}

export interface BulkActionRequest {
  church_ids: number[];
  action: string;
  notes?: string;
  reason?: string;
}

export interface BulkActionResponse {
  action: string;
  total_churches: number;
  successful: number;
  failed: number;
  results: Array<{
    church_id: number;
    church_name: string;
    action: string;
    result: string;
    success: boolean;
    error?: string;
  }>;
}

interface EnhancedChurchesState {
  churches: Church[];
  searchResponse: ChurchSearchResponse | null;
  selectedChurches: number[];
  searchParams: ChurchSearchParams;
  loading: {
    search: boolean;
    bulkAction: boolean;
    performance: boolean;
    communication: boolean;
  };
  error: string | null;
  lastSearch: string | null;
}

const initialState: EnhancedChurchesState = {
  churches: [],
  searchResponse: null,
  selectedChurches: [],
  searchParams: {
    page: 1,
    limit: 20,
    sort_by: 'created_at',
    sort_order: 'desc',
  },
  loading: {
    search: false,
    bulkAction: false,
    performance: false,
    communication: false,
  },
  error: null,
  lastSearch: null,
};

// Async thunks
// Note: searchChurches removed - now using RTK Query directly

// Note: bulkChurchAction removed - now using RTK Query directly

// Note: getChurchPerformance removed - now using RTK Query directly

// Note: sendChurchCommunication removed - now using RTK Query directly

const enhancedChurchesSlice = createSlice({
  name: 'enhancedChurches',
  initialState,
  reducers: {
    setSearchParams: (state, action: PayloadAction<Partial<ChurchSearchParams>>) => {
      state.searchParams = { ...state.searchParams, ...action.payload };
    },
    setSelectedChurches: (state, action: PayloadAction<number[]>) => {
      state.selectedChurches = action.payload;
    },
    toggleChurchSelection: (state, action: PayloadAction<number>) => {
      const churchId = action.payload;
      if (state.selectedChurches.includes(churchId)) {
        state.selectedChurches = state.selectedChurches.filter(id => id !== churchId);
      } else {
        state.selectedChurches.push(churchId);
      }
    },
    clearSelection: (state) => {
      state.selectedChurches = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    updateChurch: (state, action: PayloadAction<Church>) => {
      const index = state.churches.findIndex(church => church.id === action.payload.id);
      if (index !== -1) {
        state.churches[index] = action.payload;
      }
    },
  },
  // Note: extraReducers removed - now using RTK Query directly
});

export const {
  setSearchParams,
  setSelectedChurches,
  toggleChurchSelection,
  clearSelection,
  clearError,
  updateChurch,
} = enhancedChurchesSlice.actions;

export default enhancedChurchesSlice.reducer;

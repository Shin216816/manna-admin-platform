import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface DashboardOverview {
  overview: {
    total_users: number;
    active_users: number;
    total_churches: number;
    active_churches: number;
    active_donors: number;
  };
  revenue: {
    total_revenue: number;
    platform_fee: number;
    today_revenue: number;
    yesterday_revenue: number;
    revenue_growth: number;
  };
  growth: {
    user_growth: number;
    church_growth: number;
    revenue_growth: number;
  };
  activity: {
    recent_donations: number;
    recent_users: number;
    recent_churches: number;
  };
  kyc_status: {
    pending: number;
    approved: number;
    rejected: number;
  };
  payouts: {
    pending_payouts: number;
  };
  top_churches: Array<{
    name: string;
    revenue: number;
    donation_count: number;
  }>;
  system_alerts: Array<{
    type: string;
    title: string;
    message: string;
    severity: string;
    timestamp: string;
  }>;
  revenue_trend: Array<{
    month: string;
    revenue: number;
  }>;
  user_growth_trend: Array<{
    month: string;
    users: number;
  }>;
  last_updated: string;
}

export interface RealtimeMetrics {
  business_metrics: {
    donations_last_hour: number;
    revenue_last_hour: number;
    active_sessions: number;
  };
  system_health: {
    cpu_usage: number;
    memory_usage: number;
    disk_usage: number;
    database_connections: number;
    response_time_avg: number;
    uptime: string;
    status: string;
  };
  error_rate: number;
  timestamp: string;
}

interface DashboardState {
  overview: DashboardOverview | null;
  realtimeMetrics: RealtimeMetrics | null;
  loading: {
    overview: boolean;
    realtime: boolean;
    analytics: boolean;
  };
  error: string | null;
  lastUpdated: string | null;
}

const initialState: DashboardState = {
  overview: null,
  realtimeMetrics: null,
  loading: {
    overview: false,
    realtime: false,
    analytics: false,
  },
  error: null,
  lastUpdated: null,
};

// Note: Async thunks removed - now using RTK Query directly

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLastUpdated: (state, action: PayloadAction<string>) => {
      state.lastUpdated = action.payload;
    },
  },
  // Note: extraReducers removed - now using RTK Query directly
});

export const { clearError, setLastUpdated } = dashboardSlice.actions;
export default dashboardSlice.reducer;

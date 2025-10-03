import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { saveAuthData, loadAuthData, clearAuthData } from '../../../utils/authPersistence';

interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  permissions: string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Initialize state from localStorage
const getInitialState = (): AuthState => {
  const storedAuth = loadAuthData();
  
  if (storedAuth) {
    console.log('Initializing auth state from localStorage:', {
      hasToken: !!storedAuth.token,
      isAuthenticated: storedAuth.isAuthenticated,
      hasUser: !!storedAuth.user
    });
    
    return {
      token: storedAuth.token,
      refreshToken: storedAuth.refreshToken || null,
      user: storedAuth.user || null,
      isAuthenticated: storedAuth.isAuthenticated,
      isLoading: false,
      error: null,
    };
  }
  
  return {
    token: null,
    refreshToken: null,
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };
};

const initialState: AuthState = getInitialState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Add a rehydration action to track when state is restored
    rehydrate: (state, action) => {
      return state;
    },
    setCredentials: (state, action: PayloadAction<{ access_token: string; refresh_token?: string; user?: User }>) => {
      
      state.token = action.payload.access_token;
      if (action.payload.refresh_token) {
        state.refreshToken = action.payload.refresh_token;
      }
      if (action.payload.user) {
        state.user = action.payload.user;
      }
      state.isAuthenticated = true;
      state.error = null;
      
      // Save to localStorage immediately
      saveAuthData({
        token: action.payload.access_token,
        refreshToken: action.payload.refresh_token,
        user: action.payload.user,
        isAuthenticated: true
      });
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      
      // Update localStorage with new user data
      if (state.token) {
        saveAuthData({
          token: state.token,
          refreshToken: state.refreshToken || undefined,
          user: action.payload,
          isAuthenticated: state.isAuthenticated
        });
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    logout: (state) => {
      console.log('Auth slice: Logging out user');
      state.token = null;
      state.refreshToken = null;
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      
      // Clear localStorage
      clearAuthData();
    },
  },
});

export const { setCredentials, setUser, setLoading, setError, logout, rehydrate } = authSlice.actions;
export default authSlice.reducer;

/**
 * Authentication Persistence Utilities
 * 
 * Direct localStorage management for authentication data
 * This ensures tokens are properly saved and restored
 */

const AUTH_STORAGE_KEY = 'manna_admin_auth';

export interface AuthData {
  token: string;
  refreshToken?: string;
  user?: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    permissions: string;
    is_active: boolean;
    created_at: string;
    last_login?: string;
  };
  isAuthenticated: boolean;
  timestamp: number;
}

/**
 * Save authentication data to localStorage
 */
export const saveAuthData = (authData: Omit<AuthData, 'timestamp'>): void => {
  try {
    const dataToSave: AuthData = {
      ...authData,
      timestamp: Date.now()
    };
    
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error('Failed to save auth data to localStorage:', error);
  }
};

/**
 * Load authentication data from localStorage
 */
export const loadAuthData = (): AuthData | null => {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!stored) {
      return null;
    }
    
    const authData: AuthData = JSON.parse(stored);
    // Do not expire stored admin auth automatically; persist until explicit logout
    return authData;
  } catch (error) {
    console.error('Failed to load auth data from localStorage:', error);
    clearAuthData();
    return null;
  }
};

/**
 * Clear authentication data from localStorage
 */
export const clearAuthData = (): void => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    console.log('Auth data cleared from localStorage');
  } catch (error) {
    console.error('Failed to clear auth data from localStorage:', error);
  }
};

/**
 * Check if user is authenticated based on stored data
 */
export const isStoredAuthValid = (): boolean => {
  const authData = loadAuthData();
  return !!(authData?.token && authData?.isAuthenticated);
};

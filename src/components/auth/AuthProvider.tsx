import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setUser, logout } from '../../store/slices/auth/authSlice';
import { useValidateTokenQuery } from '../../store/services/api';

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const dispatch = useDispatch();
  const { token, isAuthenticated: isAuthState, user } = useSelector((state: RootState) => state.auth);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize once on mount
  useEffect(() => {
    setIsInitialized(true);
  }, []); // Empty dependency array - only run once on mount

  const { data: profileData, error, isLoading } = useValidateTokenQuery(undefined, {
    skip: !token || !isInitialized,
  });

  useEffect(() => {
    if (profileData?.data) {
      dispatch(setUser(profileData.data));
    }
  }, [profileData, dispatch]);

  useEffect(() => {
    // If we have a token but the validation fails, logout the user
    if (token && error && !isLoading && isInitialized) {
      console.log('Token validation failed, logging out user');
      dispatch(logout());
    }
  }, [error, token, isLoading, dispatch, isInitialized]);

  // Show loading while initializing auth state or validating token
  if (!isInitialized || (token && isLoading && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthProvider;

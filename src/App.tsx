import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { store } from './store';
import { ThemeProvider } from './contexts/ThemeContext';
import LoginPage from './pages/LoginPage';
import AdminRegisterPage from './pages/AdminRegisterPage';
import DashboardPage from './pages/DashboardPage';
import ChurchesPage from './pages/ChurchesPage';
import ChurchDetailsPage from './pages/ChurchDetailsPage';
import ChurchEditPage from './pages/ChurchEditPage';
import ChurchAnalyticsPage from './pages/ChurchAnalyticsPage';
import ChurchMembersPage from './pages/ChurchMembersPage';
import ChurchDonationsPage from './pages/ChurchDonationsPage';
import ChurchKYCPage from './pages/ChurchKYCPage';
import UsersPage from './pages/UsersPage';
import UserDetailsPage from './pages/UserDetailsPage';
import UserAnalyticsPage from './pages/UserAnalyticsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import PayoutsPage from './pages/PayoutsPage';
import KYCPage from './pages/KYCPage';
import ChurchKYCDocumentsPage from './pages/ChurchKYCDocumentsPage';
import ReferralsPage from './pages/ReferralsPage';
import SystemPage from './pages/SystemPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import AuthProvider from './components/auth/AuthProvider';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/common/ErrorBoundary';
import './App.css';

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ThemeProvider>
          <AuthProvider>
            <Router>
              <div className="App">
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/admin/register" element={<AdminRegisterPage />} />
                  <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="churches" element={<ChurchesPage />} />
                    <Route path="churches/:id" element={<ChurchDetailsPage />} />
                    <Route path="churches/:id/edit" element={<ChurchEditPage />} />
                    <Route path="churches/:id/analytics" element={<ChurchAnalyticsPage />} />
                    <Route path="churches/:id/members" element={<ChurchMembersPage />} />
                    <Route path="churches/:id/donations" element={<ChurchDonationsPage />} />
                    <Route path="churches/:id/kyc" element={<ChurchKYCPage />} />
                    <Route path="users" element={<UsersPage />} />
                    <Route path="users/:userId" element={<UserDetailsPage />} />
                    <Route path="users/:userId/analytics" element={<UserAnalyticsPage />} />
                    <Route path="analytics" element={<AnalyticsPage />} />
                    <Route path="payouts" element={<PayoutsPage />} />
                    <Route path="kyc" element={<KYCPage />} />
                    <Route path="kyc/documents/:churchId" element={<ChurchKYCDocumentsPage />} />
                    <Route path="referrals" element={<ReferralsPage />} />
                    <Route path="system" element={<SystemPage />} />
                    {/* Legacy routes for backward compatibility */}
                    <Route path="legacy/dashboard" element={<DashboardPage />} />
                  </Route>
                </Routes>
              </div>
            </Router>
          </AuthProvider>
        </ThemeProvider>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;

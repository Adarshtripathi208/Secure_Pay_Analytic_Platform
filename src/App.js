import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PaymentProvider } from './contexts/PaymentContext';
import { FraudProvider } from './contexts/FraudContext';
import { AnalyticsProvider } from './contexts/AnalyticsContext';
import { CustomerProvider } from './contexts/CustomerContext';
import { MerchantProvider } from './contexts/MerchantContext';
import Navbar from './components/Layout/Navbar';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Payments from './pages/Payments';
import Transactions from './pages/Transactions';
import Invoices from './pages/Invoices';
import Admin from './pages/Admin';
import FraudDashboard from './pages/FraudDashboard';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import Profile from './pages/Profile';
import Disputes from './pages/Disputes';
import MerchantDashboard from './pages/MerchantDashboard';
import Reports from './pages/Reports';
import AdminRegister from './pages/AdminRegister';

import { ROUTES, ROLES } from './utils/constants';

function App() {
  return (
    <AuthProvider>
      <PaymentProvider>
        <FraudProvider>
          <AnalyticsProvider>
            <MerchantProvider>
              <CustomerProvider>
                <Router>
                  <div className="app">
                    <Navbar />
                    <main className="main-content">
                      <Routes>
<Route path={ROUTES.LOGIN} element={<Login />} />
                        <Route path={ROUTES.REGISTER} element={<Register />} />
                        <Route path="/admin-register" element={<AdminRegister />} />
                        <Route
                          path={ROUTES.DASHBOARD}
                          element={
                            <ProtectedRoute>
                              <Dashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/merchant"
                          element={
                            <ProtectedRoute allowedRoles={[ROLES.MERCHANT]}>
                              <MerchantDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/analytics"
                          element={
                            <ProtectedRoute>
                              <AnalyticsDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path={ROUTES.PROFILE}
                          element={
                            <ProtectedRoute>
                              <Profile />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path={ROUTES.DISPUTES}
                          element={
                            <ProtectedRoute>
                              <Disputes />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path={ROUTES.PAYMENTS}
                          element={
                            <ProtectedRoute>
                              <Payments />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path={ROUTES.TRANSACTIONS}
                          element={
                            <ProtectedRoute>
                              <Transactions />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path={ROUTES.INVOICES}
                          element={
                            <ProtectedRoute>
                              <Invoices />
                            </ProtectedRoute>
                          }
                        />
<Route
                    path={ROUTES.FRAUD_DASHBOARD}
                    element={
                      <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <FraudDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/reports"
                    element={
                      <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                        <Reports />
                      </ProtectedRoute>
                    }
                  />

                        <Route
                          path={ROUTES.ADMIN}
                          element={
                            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                              <Admin />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
                      </Routes>
                    </main>
                  </div>
                </Router>
              </CustomerProvider>
            </MerchantProvider>
          </AnalyticsProvider>
        </FraudProvider>
      </PaymentProvider>
    </AuthProvider>
  );
}

export default App;


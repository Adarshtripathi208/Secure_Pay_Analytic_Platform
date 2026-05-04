import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useFraud } from '../../contexts/FraudContext';
import { ROUTES, ROLES } from '../../utils/constants';

const Navbar = () => {
  const { user, logout, isLoggedIn } = useAuth();
  const { alerts } = useFraud();
  const navigate = useNavigate();
  const activeAlertCount = alerts.filter(a => a.status === 'ACTIVE').length;

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  if (!isLoggedIn) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={ROUTES.DASHBOARD}>SecurePay</Link>
      </div>
      <div className="navbar-menu">
        <Link to={ROUTES.DASHBOARD} className="nav-link">Dashboard</Link>
        {user?.role === ROLES.MERCHANT && (
          <Link to="/merchant" className="nav-link">Merchant</Link>
        )}
        <Link to="/analytics" className="nav-link">Analytics</Link>
        <Link to={ROUTES.PROFILE} className="nav-link">Profile</Link>
        <Link to={ROUTES.PAYMENTS} className="nav-link">Payments</Link>

        <Link to={ROUTES.TRANSACTIONS} className="nav-link">Transactions</Link>
        <Link to={ROUTES.INVOICES} className="nav-link">Invoices</Link>


        {user?.role === ROLES.ADMIN && (
          <>
            <Link to={ROUTES.ADMIN} className="nav-link">Admin</Link>
            <Link to="/reports" className="nav-link">Reports</Link>

            <Link to={ROUTES.FRAUD_DASHBOARD} className="nav-link fraud-nav-link">
              Fraud Detection
              {activeAlertCount > 0 && (
                <span className="alert-badge">{activeAlertCount}</span>
              )}
            </Link>
          </>
        )}
        {user?.role !== ROLES.ADMIN && activeAlertCount > 0 && (
          <span className="nav-link fraud-nav-link" style={{ cursor: 'default' }}>
            🛡️ Alerts
            <span className="alert-badge">{activeAlertCount}</span>
          </span>
        )}
      </div>
      <div className="navbar-end">
        <span className="user-info">
          {user?.name} ({user?.role})
        </span>
        <Link to={ROUTES.DISPUTES} className="btn btn-secondary btn-sm">
          Disputes
        </Link>
        <button onClick={handleLogout} className="btn btn-secondary">
          Logout
        </button>
      </div>

    </nav>
  );
};

export default Navbar;


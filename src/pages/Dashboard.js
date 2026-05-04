import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePayment } from '../contexts/PaymentContext';
import { useFraud } from '../contexts/FraudContext';

const Dashboard = () => {
  const { user, toggle2FA } = useAuth();
  const { stats, payments, refreshPayments, refreshStats, refreshTransactions, refreshInvoices } = usePayment();
  const { alerts, refreshAlerts } = useFraud();

  useEffect(() => {
    refreshPayments();
    refreshStats();
    refreshTransactions();
    refreshInvoices();
    refreshAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggle2FA = async () => {
    try {
      await toggle2FA(!user.twoFactorEnabled);
      alert(`Two-factor authentication ${!user.twoFactorEnabled ? 'enabled' : 'disabled'}!`);
    } catch (err) {
      alert(err.message);
    }
  };

  const recentPayments = payments.slice(0, 5);
  const userAlerts = alerts.filter(a => a.status === 'ACTIVE');

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.name}!</p>
      </div>

      {/* Fraud Alert Banner for Users */}
      {userAlerts.length > 0 && (
        <div className="alert alert-error" style={{ marginBottom: 24 }}>
          <strong>⚠️ Security Alert:</strong> You have {userAlerts.length} active fraud alert{userAlerts.length > 1 ? 's' : ''} on your account. Please review your recent activity.
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>₹{stats?.successAmount?.toFixed(2) || '0.00'}</h3>
            <p>Total Processed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats?.success || 0}</h3>
            <p>Successful</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{stats?.pending || 0}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <h3>{stats?.failed || 0}</h3>
            <p>Failed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">↩</div>
          <div className="stat-info">
            <h3>{stats?.refunded || 0}</h3>
            <p>Refunded</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{stats?.total || 0}</h3>
            <p>Total Payments</p>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="section-card">
          <h3>Recent Payments</h3>
          {recentPayments.length === 0 ? (
            <p className="empty-text">No payments yet. Create your first payment!</p>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Fraud Score</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="amount">₹{p.amount.toFixed(2)}</td>
                      <td>{p.method}</td>
                      <td>
                        <span className={`status-badge status-${p.status.toLowerCase()}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>
                        {p.fraudScore !== undefined ? (
                          <span className={`fraud-score-badge ${p.fraudScore >= 50 ? 'fraud-high' : p.fraudScore >= 25 ? 'fraud-medium' : 'fraud-low'}`}>
                            {p.fraudScore}
                          </span>
                        ) : (
                          <span className="fraud-score-badge fraud-low">0</span>
                        )}
                      </td>
                      <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="section-card">
          <h3>Security Settings</h3>
          <div className="security-item">
            <div>
              <strong>Two-Factor Authentication</strong>
              <p>{user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p>
            </div>
            <button className="btn btn-secondary" onClick={handleToggle2FA}>
              {user?.twoFactorEnabled ? 'Disable' : 'Enable'} 2FA
            </button>
          </div>
          <div className="security-item">
            <div>
              <strong>Account Role</strong>
              <p>{user?.role}</p>
            </div>
          </div>
          <div className="security-item">
            <div>
              <strong>Email</strong>
              <p>{user?.email}</p>
            </div>
          </div>
          {userAlerts.length > 0 && (
            <div className="security-item" style={{ background: '#ffebee', borderRadius: 8, padding: 12, marginTop: 8 }}>
              <div>
                <strong style={{ color: '#c62828' }}>⚠️ Active Fraud Alerts</strong>
                <p style={{ color: '#c62828' }}>{userAlerts.length} alert{userAlerts.length > 1 ? 's' : ''} requiring attention</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


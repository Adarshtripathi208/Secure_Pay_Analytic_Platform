import React, { useState, useEffect, useRef } from 'react';
import { useFraud } from '../contexts/FraudContext';

const FraudDashboard = () => {
  const { stats, alerts, loginAttempts, refreshFraudData, resolveAlert, dismissAlert, loading } = useFraud();
  const [activeTab, setActiveTab] = useState('overview');
  const [currentTime, setCurrentTime] = useState(new Date());
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      refreshFraudData();
    }
  }, [refreshFraudData]);

  // Live clock for real-time feel
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleResolve = (alertId) => {
    resolveAlert(alertId);
    alert('Alert resolved');
  };

  const handleDismiss = (alertId) => {
    dismissAlert(alertId);
    alert('Alert dismissed');
  };

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'HIGH': return 'severity-high';
      case 'MEDIUM': return 'severity-medium';
      case 'LOW': return 'severity-low';
      default: return 'severity-low';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'ACTIVE': return 'status-active';
      case 'RESOLVED': return 'status-resolved';
      case 'DISMISSED': return 'status-dismissed';
      default: return '';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'SUSPICIOUS_LOGIN': return '🔐 Suspicious Login';
      case 'HIGH_RISK_TRANSACTION': return '💳 High-Risk Payment';
      default: return '⚠️ Alert';
    }
  };

  const renderSeverityGauge = (value, max = 100) => {
    const percentage = Math.min((value / max) * 100, 100);
    const color = percentage >= 75 ? '#c62828' : percentage >= 50 ? '#ed6c02' : percentage >= 25 ? '#e65100' : '#2e7d32';
    return (
      <div className="gauge-container">
        <div className="gauge-bar" style={{ width: `${percentage}%`, background: color }} />
        <span className="gauge-value">{value.toFixed ? value.toFixed(1) : value}</span>
      </div>
    );
  };

  const renderOverview = () => {
    const totalRiskScore = stats ? Math.round(stats.avgTransactionRisk + stats.totalSuspiciousLogins * 2) : 0;

    return (
      <>
        {/* Overall Risk Score */}
        <div className="section-card risk-score-card">
          <h3>Overall System Risk Score</h3>
          <div className="risk-score-display">
            <div className="risk-score-circle" style={{
              borderColor: totalRiskScore >= 75 ? '#c62828' : totalRiskScore >= 50 ? '#ed6c02' : totalRiskScore >= 25 ? '#f9a825' : '#2e7d32'
            }}>
              <span className="risk-score-value">{totalRiskScore}</span>
              <span className="risk-score-label">/ 100</span>
            </div>
            <div className="risk-score-status">
              <h2 style={{ color: totalRiskScore >= 75 ? '#c62828' : totalRiskScore >= 50 ? '#ed6c02' : totalRiskScore >= 25 ? '#f9a825' : '#2e7d32' }}>
                {totalRiskScore >= 75 ? '🔴 CRITICAL' : totalRiskScore >= 50 ? '🟠 HIGH' : totalRiskScore >= 25 ? '🟡 ELEVATED' : '🟢 LOW'}
              </h2>
              <p>{totalRiskScore >= 75 ? 'Immediate action required. Multiple high-risk events detected.' : totalRiskScore >= 50 ? 'Increased vigilance needed. Review flagged transactions.' : totalRiskScore >= 25 ? 'Some anomalies detected. Monitor closely.' : 'System is operating normally.'}</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card danger">
            <div className="stat-icon">🚨</div>
            <div className="stat-info">
              <h3>{stats?.highRiskAlerts || 0}</h3>
              <p>High Risk Alerts</p>
            </div>
          </div>
          <div className="stat-card warning">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <h3>{stats?.mediumRiskAlerts || 0}</h3>
              <p>Medium Risk Alerts</p>
            </div>
          </div>
          <div className="stat-card info">
            <div className="stat-icon">🔓</div>
            <div className="stat-info">
              <h3>{stats?.totalFailedLogins || 0}</h3>
              <p>Failed Logins</p>
            </div>
          </div>
          <div className="stat-card info">
            <div className="stat-icon">🚩</div>
            <div className="stat-info">
              <h3>{stats?.flaggedTransactions || 0}</h3>
              <p>Flagged Payments</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>{stats?.avgTransactionRisk?.toFixed(1) || 0}</h3>
              <p>Avg Transaction Risk</p>
            </div>
          </div>
          <div className="stat-card success">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>{stats?.resolvedAlerts || 0}</h3>
              <p>Resolved Alerts</p>
            </div>
          </div>
        </div>

        {/* Risk Breakdown */}
        <div className="section-card">
          <h3>Risk Breakdown</h3>
          <div className="risk-breakdown">
            <div className="risk-item">
              <span>Failed Login Attempts</span>
              {renderSeverityGauge(stats?.totalFailedLogins || 0, 20)}
            </div>
            <div className="risk-item">
              <span>Suspicious Logins</span>
              {renderSeverityGauge(stats?.totalSuspiciousLogins || 0, 10)}
            </div>
            <div className="risk-item">
              <span>Flagged Transactions</span>
              {renderSeverityGauge(stats?.flaggedTransactions || 0, 10)}
            </div>
            <div className="risk-item">
              <span>Average Transaction Risk</span>
              {renderSeverityGauge(stats?.avgTransactionRisk || 0, 100)}
            </div>
            <div className="risk-item">
              <span>Active Alerts</span>
              {renderSeverityGauge(stats?.activeAlerts || 0, 20)}
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderAlerts = () => (
    <div className="section-card">
      <h3>Fraud Alerts ({alerts.filter(a => a.status === 'ACTIVE').length} Active)</h3>
      {alerts.length === 0 ? (
        <div className="empty-state">
          <p>🛡️ No fraud alerts yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table fraud-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Severity</th>
                <th>Title</th>
                <th>Risk Score</th>
                <th>Status</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id} className={alert.status === 'ACTIVE' ? 'alert-active-row' : ''}>
                  <td>{getTypeLabel(alert.type)}</td>
                  <td>
                    <span className={`severity-badge ${getSeverityClass(alert.severity)}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td className="alert-title">{alert.title}</td>
                  <td>
                    <div className="mini-gauge">
                      <div className="mini-gauge-bar" style={{
                        width: `${alert.score}%`,
                        background: alert.score >= 75 ? '#c62828' : alert.score >= 50 ? '#ed6c02' : '#f9a825'
                      }} />
                      <span>{alert.score}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge-small ${getStatusClass(alert.status)}`}>
                      {alert.status}
                    </span>
                  </td>
                  <td>{new Date(alert.timestamp).toLocaleString()}</td>
                  <td className="actions">
                    {alert.status === 'ACTIVE' && (
                      <>
                        <button className="btn btn-sm btn-success" onClick={() => handleResolve(alert.id)}>
                          Resolve
                        </button>
                        <button className="btn btn-sm btn-secondary" onClick={() => handleDismiss(alert.id)}>
                          Dismiss
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderLoginAttempts = () => (
    <div className="section-card">
      <h3>Recent Login Attempts ({loginAttempts.length})</h3>
      {loginAttempts.length === 0 ? (
        <div className="empty-state">
          <p>🔐 No login attempts recorded yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table fraud-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Status</th>
                <th>IP Address</th>
                <th>Location</th>
                <th>Device</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {loginAttempts.map((attempt) => (
                <tr key={attempt.id} className={!attempt.success ? 'alert-active-row' : ''}>
                  <td>{attempt.email}</td>
                  <td>
                    <span className={`status-badge-small ${attempt.success ? 'status-resolved' : 'status-active'}`}>
                      {attempt.success ? '✅ Success' : '❌ Failed'}
                    </span>
                  </td>
                  <td className="mono">{attempt.ip}</td>
                  <td>{attempt.geo ? `${attempt.geo.city}, ${attempt.geo.country}` : 'N/A'}</td>
                  <td className="mono" title={attempt.deviceId}>{attempt.deviceId ? attempt.deviceId.slice(0, 8) + '...' : 'N/A'}</td>
                  <td>{new Date(attempt.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderRiskProfiles = () => {
    const users = JSON.parse(localStorage.getItem('sp_users') || '[]');
    const riskProfiles = JSON.parse(localStorage.getItem('sp_risk_profiles') || '{}');

    return (
      <div className="section-card">
        <h3>User Risk Profiles</h3>
        {users.length === 0 ? (
          <div className="empty-state"><p>No users found.</p></div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Trust Score</th>
                  <th>Total Alerts</th>
                  <th>First Seen</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const profile = riskProfiles[u.id] || { trustScore: 100, totalAlerts: 0 };
                  const userAlerts = alerts.filter(a => a.userId === u.id && a.status === 'ACTIVE');
                  return (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <div className="mini-gauge">
                          <div className="mini-gauge-bar" style={{
                            width: `${profile.trustScore}%`,
                            background: profile.trustScore >= 80 ? '#2e7d32' : profile.trustScore >= 50 ? '#f9a825' : '#c62828'
                          }} />
                          <span>{profile.trustScore}</span>
                        </div>
                      </td>
                      <td>{userAlerts.length}</td>
                      <td>{profile.firstSeen ? new Date(profile.firstSeen).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <span className={`status-badge-small ${userAlerts.length > 0 ? 'status-active' : 'status-resolved'}`}>
                          {userAlerts.length > 0 ? '⚠️ Flagged' : '✅ Clean'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="page fraud-page">
      <div className="page-header">
        <div>
          <h1>Fraud Detection & Risk Analysis</h1>
          <p>Real-time monitoring and risk assessment dashboard</p>
          <p className="live-timestamp">🟢 Live • {currentTime.toLocaleString()}</p>
        </div>
        <button className="btn btn-primary" onClick={refreshFraudData} disabled={loading}>
          {loading ? '⏳ Refreshing...' : '🔄 Refresh'}
        </button>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          📊 Overview
        </button>
        <button className={`tab ${activeTab === 'alerts' ? 'active' : ''}`} onClick={() => setActiveTab('alerts')}>
          🚨 Alerts ({alerts.filter(a => a.status === 'ACTIVE').length})
        </button>
        <button className={`tab ${activeTab === 'logins' ? 'active' : ''}`} onClick={() => setActiveTab('logins')}>
          🔐 Login Attempts ({loginAttempts.length})
        </button>
        <button className={`tab ${activeTab === 'profiles' ? 'active' : ''}`} onClick={() => setActiveTab('profiles')}>
          👤 Risk Profiles
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'alerts' && renderAlerts()}
        {activeTab === 'logins' && renderLoginAttempts()}
        {activeTab === 'profiles' && renderRiskProfiles()}
      </div>
    </div>
  );
};

export default FraudDashboard;


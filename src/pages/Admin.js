import React, { useState, useEffect } from 'react';
import { getAllUsers, getAllActivityLogs } from '../services/authService';
import { getPaymentStats } from '../services/paymentService';
import { ROLES } from '../utils/constants';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    setUsers(getAllUsers());
    setLogs(getAllActivityLogs());
    setStats(getPaymentStats());
  }, []);

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case ROLES.ADMIN: return 'role-admin';
      case ROLES.MERCHANT: return 'role-merchant';
      default: return 'role-customer';
    }
  };

  const renderOverview = () => (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{users.length}</h3>
            <p>Total Users</p>
          </div>
        </div>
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
            <p>Successful Payments</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <h3>{logs.length}</h3>
            <p>Activity Logs</p>
          </div>
        </div>
      </div>

      <div className="section-card">
        <h3>Payment Statistics</h3>
        <div className="stats-row">
          <div className="stat-item">
            <span className="stat-label">Total Payments</span>
            <span className="stat-value">{stats?.total || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Pending</span>
            <span className="stat-value warning">{stats?.pending || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Failed</span>
            <span className="stat-value error">{stats?.failed || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Refunded</span>
            <span className="stat-value info">{stats?.refunded || 0}</span>
          </div>
        </div>
      </div>
    </>
  );

  const renderUsers = () => (
    <div className="section-card">
      <h3>User Management</h3>
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Verified</th>
              <th>2FA</th>
              <th>Joined</th>
              <th>Last Login</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${getRoleBadgeClass(user.role)}`}>
                    {user.role}
                  </span>
                </td>
                <td>{user.isVerified ? '✅' : '❌'}</td>
                <td>{user.twoFactorEnabled ? '✅' : '❌'}</td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderLogs = () => (
    <div className="section-card">
      <h3>Activity Logs</h3>
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Action</th>
              <th>User</th>
              <th>Timestamp</th>
              <th>IP Address</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.slice().reverse().map((log) => {
              const logUser = users.find(u => u.id === log.userId);
              return (
                <tr key={log.id}>
                  <td>
                    <span className={`log-action action-${log.action.toLowerCase().replace(/\s+/g, '-')}`}>
                      {log.action}
                    </span>
                  </td>
                  <td>{logUser?.name || log.userId.slice(0, 8)}</td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="mono">{log.ipAddress}</td>
                  <td>
                    <pre className="log-details">{JSON.stringify(log.details, null, 2)}</pre>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="page admin-page">
      <div className="page-header">
        <h1>Admin Panel</h1>
      </div>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button 
          className={`tab ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          Activity Logs
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'logs' && renderLogs()}
      </div>
    </div>
  );
};

export default Admin;

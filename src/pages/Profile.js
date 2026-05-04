import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCustomer } from '../contexts/CustomerContext';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import { NOTIFICATION_TYPES } from '../services/notificationService';

const Profile = () => {
  const { user } = useAuth();
  const {
    profile,
    savedMethods,
    notifications,
    billing,
    updateCustomerProfile,
    addPaymentMethod,
    removePaymentMethod,
    setDefaultMethod,
    createNotification,
    markNotificationAsRead,
  } = useCustomer();

  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: profile.name || user?.name || '',
    phone: profile.phone || '',
    address: profile.billingAddress || '',
  });
  const [addingMethod, setAddingMethod] = useState(false);
  const [methodData, setMethodData] = useState({ type: 'card', lastFour: '', expiry: '', upiId: '', walletId: '' });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateCustomerProfile(formData);
      setEditing(false);
      createNotification(NOTIFICATION_TYPES.PROFILE_UPDATE, 'Profile updated successfully');
    } catch (error) {
      alert(error.message);
    }
  };

  const handleAddMethod = async (e) => {
    e.preventDefault();
    try {
      await addPaymentMethod(methodData);
      setAddingMethod(false);
      setMethodData({ type: 'card', lastFour: '', expiry: '', upiId: '', walletId: '' });
      createNotification(NOTIFICATION_TYPES.SAVED_METHOD_ADDED, 'Payment method saved');
    } catch (error) {
      alert(error.message);
    }
  };

  if (!user) {
    navigate(ROUTES.LOGIN);
    return null;
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Customer Profile</h1>
        <p>Manage your account, payment methods and billing</p>
      </div>

      {/* Profile Section */}
      <div className="section-card">
        <h3>Personal Information</h3>
        <form onSubmit={handleProfileUpdate}>
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                className="form-control"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="form-control" value={user.email} disabled />
            </div>
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              className="form-control"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Billing Address</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Enter billing address"
            />
          </div>
          <div className="form-row">
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Saved Payment Methods */}
      <div className="section-card">
        <h3>Saved Payment Methods ({savedMethods.length})</h3>
        <div className="form-row">
          <button className="btn btn-secondary" onClick={() => setAddingMethod(true)}>
            + Add New Method
          </button>
        </div>
        {addingMethod && (
          <div className="form-overlay">
            <h4>Add Payment Method</h4>
            <form onSubmit={handleAddMethod}>
              <div className="form-group">
                <label>Type</label>
                <select 
                  className="form-control" 
                  value={methodData.type}
                  onChange={(e) => setMethodData({ ...methodData, type: e.target.value })}
                >
                  <option value="card">Credit/Debit Card</option>
                  <option value="upi">UPI</option>
                  <option value="wallet">Wallet</option>
                </select>
              </div>
              {methodData.type === 'card' && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Last 4 Digits</label>
                    <input
                      type="text"
                      className="form-control"
                      maxLength="4"
                      value={methodData.lastFour}
                      onChange={(e) => setMethodData({ ...methodData, lastFour: e.target.value.replace(/\D/g, '') })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Expiry MM/YY</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="12/25"
                      value={methodData.expiry}
                      onChange={(e) => setMethodData({ ...methodData, expiry: e.target.value })}
                      required
                    />
                  </div>
                </div>
              )}
              {methodData.type === 'upi' && (
                <div className="form-group">
                  <label>UPI ID</label>
                  <input
                    type="text"
                    className="form-control"
                    value={methodData.upiId}
                    onChange={(e) => setMethodData({ ...methodData, upiId: e.target.value })}
                    placeholder="user@upi"
                    required
                  />
                </div>
              )}
              {methodData.type === 'wallet' && (
                <div className="form-group">
                  <label>Wallet ID</label>
                  <input
                    type="text"
                    className="form-control"
                    value={methodData.walletId}
                    onChange={(e) => setMethodData({ ...methodData, walletId: e.target.value })}
                    placeholder="WALLET123"
                    required
                  />
                </div>
              )}
              <button type="submit" className="btn btn-primary">
                Save Method
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setAddingMethod(false)}>
                Cancel
              </button>
            </form>
          </div>
        )}

        <div className="saved-methods-grid">
          {savedMethods.map((method) => (
            <div key={method.id} className="saved-method-card">
              <div className="method-icon">
                {method.type === 'card' && '💳'}
                {method.type === 'upi' && '📱'}
                {method.type === 'wallet' && '💼'}
              </div>
              <div className="method-details">
                <div className="method-name">
                  {method.type === 'card' && `**** ${method.lastFour}`}
                  {method.type === 'upi' && method.upiId}
                  {method.type === 'wallet' && method.walletId}
                </div>
                {method.isDefault && <span className="default-badge">Default</span>}
                {method.type === 'card' && <div className="method-extra">Expires {method.expiry}</div>}
              </div>
              <div className="method-actions">
                {!method.isDefault && (
                  <button 
                    className="btn btn-sm btn-secondary" 
                    onClick={() => setDefaultMethod(method.id)}
                  >
                    Set Default
                  </button>
                )}
                <button 
                  className="btn btn-sm" 
                  style={{ color: '#d32f2f' }}
                  onClick={() => removePaymentMethod(method.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Billing Summary */}
      <div className="section-card">
        <h3>Billing Summary</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>₹{billing.totalSpent?.toLocaleString() || 0}</h3>
            <p>Total Spent</p>
          </div>
          <div className="stat-card">
            <h3>{billing.successfulPayments || 0}</h3>
            <p>Successful Payments</p>
          </div>
          <div className="stat-card">
            <h3>{billing.successRate || 0}%</h3>
            <p>Success Rate</p>
          </div>
          <div className="stat-card">
            <h3>{billing.invoices?.length || 0}</h3>
            <p>Invoices</p>
          </div>
        </div>
      </div>

      {/* Recent Notifications */}
      <div className="section-card">
        <h3>Notifications ({notifications.filter(n => !n.read).length})</h3>
        <div className="notifications-list">
                {notifications.slice(0, 5).map((notif) => (
                  <div key={notif.id} className={`notification-item ${notif.read ? 'read' : 'unread'}`}>
                    <div className="notif-icon">
                      {notif.type === 'PAYMENT_SUCCESS' && '✅'}
                      {notif.type === 'FRAUD_ALERT' && '⚠️'}
                    </div>
                    <div className="notif-content">
                      <p>{notif.message}</p>
                      <small>{new Date(notif.timestamp).toLocaleString()}</small>
                    </div>
                    {!notif.read && (
                      <button 
                        className="btn btn-sm btn-success" 
                        onClick={() => markNotificationAsRead(notif.id)}
                      >
                        Read
                      </button>
                    )}
                  </div>
                ))}

        </div>
      </div>
    </div>
  );
};

export default Profile;


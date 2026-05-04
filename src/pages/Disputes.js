import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCustomer } from '../contexts/CustomerContext';
import { usePayment } from '../contexts/PaymentContext';
import { createDispute, DISPUTE_STATUS } from '../services/disputeService';
import { ROUTES } from '../utils/constants';
import { useNavigate } from 'react-router-dom';

const Disputes = () => {
  const { user } = useAuth();
  const { disputes } = useCustomer();
  const { payments } = usePayment();
  const navigate = useNavigate();
  const [creatingDispute, setCreatingDispute] = useState(false);
  const [disputeForm, setDisputeForm] = useState({ paymentId: '', type: 'refund', message: '' });

  const handleCreateDispute = async (e) => {
    e.preventDefault();
    if (!disputeForm.paymentId || !disputeForm.message) {
      alert('Please select payment and add message');
      return;
    }

    try {
      const disputeData = {
        paymentId: disputeForm.paymentId,
        type: disputeForm.type,
        message: disputeForm.message,
        amount: payments.find(p => p.id === disputeForm.paymentId)?.amount || 0,
      };
      await createDispute(user.id, disputeData);
      setCreatingDispute(false);
      setDisputeForm({ paymentId: '', type: 'refund', message: '' });
      alert('Dispute created successfully');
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
        <h1>Disputes & Complaints</h1>
        <p>Manage your disputes and refunds</p>
      </div>

      {/* Create Dispute */}
      <div className="section-card">
        <h3>Create New Dispute</h3>
        <button className="btn btn-primary" onClick={() => setCreatingDispute(true)}>
          + New Dispute
        </button>
        {creatingDispute && (
          <div className="form-overlay">
            <h4>File Dispute</h4>
            <form onSubmit={handleCreateDispute}>
              <div className="form-group">
                <label>Payment</label>
                <select 
                  className="form-control"
                  value={disputeForm.paymentId}
                  onChange={(e) => setDisputeForm({ ...disputeForm, paymentId: e.target.value })}
                  required
                >
                  <option value="">Select payment</option>
                  {payments.slice(0, 10).map((payment) => (
                    <option key={payment.id} value={payment.id}>
                      {payment.method} - ₹{payment.amount} - {new Date(payment.createdAt).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Type</label>
                <select 
                  className="form-control"
                  value={disputeForm.type}
                  onChange={(e) => setDisputeForm({ ...disputeForm, type: e.target.value })}
                >
                  <option value="refund">Refund Request</option>
                  <option value="complaint">Complaint</option>
                </select>
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea
                  className="form-control"
                  rows="4"
                  value={disputeForm.message}
                  onChange={(e) => setDisputeForm({ ...disputeForm, message: e.target.value })}
                  placeholder="Describe your issue..."
                  required
                />
              </div>
              <div className="form-row">
                <button type="button" className="btn btn-secondary" onClick={() => setCreatingDispute(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Dispute
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Active Disputes */}
      <div className="section-card">
        <h3>Open Disputes ({disputes.filter(d => d.status === DISPUTE_STATUS.OPEN).length})</h3>
        {disputes.filter(d => d.status === DISPUTE_STATUS.OPEN).length === 0 ? (
          <p className="empty-text">No open disputes. All resolved!</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {disputes.filter(d => d.status === DISPUTE_STATUS.OPEN).map((dispute) => {
                  const payment = payments.find(p => p.id === dispute.paymentId);
                  return (
                    <tr key={dispute.id}>
                      <td>{new Date(dispute.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-badge ${dispute.type === 'refund' ? 'status-refunded' : 'status-warning'}`}>
                          {dispute.type.toUpperCase()}
                        </span>
                      </td>
                      <td>{payment ? payment.method : 'N/A'}</td>
                      <td><span className="status-badge status-active">{dispute.status}</span></td>
                      <td>₹{dispute.amount.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Dispute History */}
      <div className="section-card">
        <h3>Dispute History</h3>
        {disputes.filter(d => d.status !== DISPUTE_STATUS.OPEN).length === 0 ? (
          <p className="empty-text">No closed disputes</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Admin Response</th>
                </tr>
              </thead>
              <tbody>
                {disputes.filter(d => d.status !== DISPUTE_STATUS.OPEN).map((dispute) => (
                  <tr key={dispute.id}>
                    <td>{new Date(dispute.createdAt).toLocaleDateString()}</td>
                    <td>{dispute.type}</td>
                    <td>
                      <span className={`status-badge status-${dispute.status.toLowerCase().replace('_', '-')}`}>
                        {dispute.status}
                      </span>
                    </td>
                    <td>{dispute.adminResponse || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Disputes;


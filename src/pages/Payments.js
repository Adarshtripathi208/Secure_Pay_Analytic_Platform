import React, { useState, useEffect, useRef } from 'react';
import { usePayment } from '../contexts/PaymentContext';
import PaymentForm from '../components/Payment/PaymentForm';
import { PAYMENT_STATUS } from '../utils/constants';

const Payments = () => {
  const { payments, loading, refreshPayments, addPayment, executePayment, processRefund, createInvoice } = usePayment();
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      refreshPayments();
    }
  }, [refreshPayments]);

  const handleCreatePayment = async (formData) => {
    try {
      const { payment, risk } = await addPayment(formData);
      if (risk.score >= 50) {
        alert(`⚠️ Fraud Alert: This payment has a risk score of ${risk.score}/100. Flags: ${risk.flags.join(', ')}`);
      }
      setShowForm(false);
      alert('Payment created! Now processing...');
      setTimeout(async () => {
        await executePayment(payment.id);
        alert(`Payment ${payment.id.slice(0, 8)}... processed!`);
      }, 500);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleProcessPayment = async (paymentId) => {
    try {
      await executePayment(paymentId);
      alert('Payment processed successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRefund = async (payment) => {
    if (!window.confirm(`Refund ₹${payment.amount.toFixed(2)}?`)) return;
    try {
      await processRefund(payment.id, payment.amount);
      alert('Refund processed successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleGenerateInvoice = async (payment) => {
    try {
      await createInvoice(payment.id);
      alert('Invoice generated successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredPayments = filter === 'All' 
    ? payments 
    : payments.filter(p => p.status === filter);

  const getStatusClass = (status) => {
    switch (status) {
      case PAYMENT_STATUS.SUCCESS: return 'status-success';
      case PAYMENT_STATUS.PENDING: return 'status-pending';
      case PAYMENT_STATUS.FAILED: return 'status-failed';
      case PAYMENT_STATUS.REFUNDED: return 'status-refunded';
      default: return '';
    }
  };

  const getFraudScoreClass = (score) => {
    if (score === undefined || score === null) return '';
    if (score >= 50) return 'fraud-high';
    if (score >= 25) return 'fraud-medium';
    return 'fraud-low';
  };

  return (
    <div className="page payments-page">
      <div className="page-header">
        <h1>Payments</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Payment'}
        </button>
      </div>

      {showForm && (
        <div className="form-overlay">
          <PaymentForm onSubmit={handleCreatePayment} loading={loading} />
        </div>
      )}

      <div className="filter-bar">
        <label>Filter:</label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="form-control">
          <option value="All">All Statuses</option>
          {Object.values(PAYMENT_STATUS).map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      {filteredPayments.length === 0 ? (
        <div className="empty-state">
          <p>No payments found.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Description</th>
                <th>Status</th>
                <th>Fraud Score</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className={payment.fraudScore >= 50 ? 'alert-active-row' : ''}>
                  <td className="mono">{payment.id.slice(0, 8)}...</td>
                  <td className="amount">{payment.currency} {payment.amount.toFixed(2)}</td>
                  <td>{payment.method}</td>
                  <td>{payment.description}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(payment.status)}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td>
                    {payment.fraudScore !== undefined ? (
                      <span className={`fraud-score-badge ${getFraudScoreClass(payment.fraudScore)}`}>
                        {payment.fraudScore}
                      </span>
                    ) : (
                      <span className="fraud-score-badge fraud-low">0</span>
                    )}
                  </td>
                  <td>{new Date(payment.createdAt).toLocaleString()}</td>
                  <td className="actions">
                    {payment.status === PAYMENT_STATUS.PENDING && (
                      <button 
                        className="btn btn-sm btn-success" 
                        onClick={() => handleProcessPayment(payment.id)}
                        disabled={loading}
                      >
                        Process
                      </button>
                    )}
                    {payment.status === PAYMENT_STATUS.SUCCESS && (
                      <>
                        <button 
                          className="btn btn-sm btn-warning" 
                          onClick={() => handleRefund(payment)}
                          disabled={loading}
                        >
                          Refund
                        </button>
                        <button 
                          className="btn btn-sm btn-primary" 
                          onClick={() => handleGenerateInvoice(payment)}
                          disabled={loading}
                        >
                          Invoice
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
};

export default Payments;


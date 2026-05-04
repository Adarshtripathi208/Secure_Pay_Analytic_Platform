import React from 'react';
import { PAYMENT_STATUS, TRANSACTION_TYPES } from '../../utils/constants';

const TransactionList = ({ transactions, title = 'Transactions' }) => {
  const getStatusClass = (status) => {
    switch (status) {
      case PAYMENT_STATUS.SUCCESS: return 'status-success';
      case PAYMENT_STATUS.PENDING: return 'status-pending';
      case PAYMENT_STATUS.FAILED: return 'status-failed';
      case PAYMENT_STATUS.REFUNDED: return 'status-refunded';
      default: return '';
    }
  };

  const getTypeIcon = (type) => {
    return type === TRANSACTION_TYPES.REFUND ? '↩' : '💳';
  };

  if (!transactions || transactions.length === 0) {
    return (
      <div className="empty-state">
        <p>No transactions found.</p>
      </div>
    );
  }

  return (
    <div className="transaction-list">
      <h3>{title}</h3>
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Method</th>
              <th>Date</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td>
                  <span className="type-icon">{getTypeIcon(tx.type)}</span>
                  {tx.type}
                </td>
                <td className="amount">₹{tx.amount.toFixed(2)}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(tx.status)}`}>
                    {tx.status}
                  </span>
                </td>
                <td>{tx.metadata?.method || 'N/A'}</td>
                <td>{new Date(tx.timestamp).toLocaleString()}</td>
                <td className="reference">{tx.metadata?.gatewayRef || tx.id.slice(0, 8)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionList;

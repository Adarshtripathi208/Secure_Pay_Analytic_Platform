import React, { useEffect, useRef } from 'react';
import { usePayment } from '../contexts/PaymentContext';
import TransactionList from '../components/Payment/TransactionList';

const Transactions = () => {
  const { transactions, refreshTransactions } = usePayment();
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      refreshTransactions();
    }
  }, [refreshTransactions]);

  return (
    <div className="page transactions-page">
      <div className="page-header">
        <h1>Transaction History</h1>
        <button className="btn btn-secondary" onClick={refreshTransactions}>
          Refresh
        </button>
      </div>
      <TransactionList transactions={transactions} />
    </div>
  );
};

export default Transactions;


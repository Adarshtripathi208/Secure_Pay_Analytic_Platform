import React, { useEffect } from 'react';
import { usePayment } from '../contexts/PaymentContext';
import InvoiceGenerator from '../components/Payment/InvoiceGenerator';

const Invoices = () => {
  const { invoices, refreshInvoices } = usePayment();

  useEffect(() => {
    refreshInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page invoices-page">
      <div className="page-header">
        <h1>Invoices</h1>
        <button className="btn btn-secondary" onClick={refreshInvoices}>
          Refresh
        </button>
      </div>
      <InvoiceGenerator invoices={invoices} />
    </div>
  );
};

export default Invoices;

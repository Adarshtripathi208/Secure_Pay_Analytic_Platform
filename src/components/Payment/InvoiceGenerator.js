import React from 'react';
import { downloadInvoice } from '../../services/invoiceService';

const InvoiceGenerator = ({ invoices }) => {
  if (!invoices || invoices.length === 0) {
    return (
      <div className="empty-state">
        <p>No invoices generated yet.</p>
      </div>
    );
  }

  return (
    <div className="invoice-list">
      <h3>Generated Invoices</h3>
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Generated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td>{inv.invoiceId}</td>
                <td className="amount">
                  {inv.currency} {inv.amount.toFixed(2)}
                </td>
                <td>
                  <span className={`status-badge status-${inv.status.toLowerCase()}`}>
                    {inv.status}
                  </span>
                </td>
                <td>{new Date(inv.generatedAt).toLocaleString()}</td>
                <td>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => downloadInvoice(inv)}
                  >
                    Download PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InvoiceGenerator;

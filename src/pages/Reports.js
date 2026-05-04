import React, { useState } from 'react';
import { generateTransactionStatementPDF, generateTaxReportPDF, generateTransactionExcel, generateAuditLogCSV, downloadReport } from '../services/reportService';
import { getAllActivityLogs } from '../services/authService';
import { getAllPayments } from '../services/paymentService';

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    reportType: 'transactions',
    userId: '',
    startDate: '',
    endDate: '',
    period: 'month',
  });

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      let reportData;
      let filename;
      
      switch (filters.reportType) {
        case 'transactions-pdf':
          const pdfDoc = generateTransactionStatementPDF(filters.userId, filters.startDate, filters.endDate);
          pdfDoc.save('transaction-statement.pdf');
          break;
          
        case 'transactions-excel':
          reportData = generateTransactionExcel(filters.userId);
          filename = 'transactions.xlsx';
          downloadReport(reportData, filename);
          break;
          
        case 'tax':
          const taxDoc = generateTaxReportPDF(filters.period);
          taxDoc.save('tax-report.pdf');
          break;
          
        case 'audit':
          reportData = generateAuditLogCSV();
          filename = 'audit-logs.csv';
          downloadReport(new Blob([reportData]), filename);
          break;
          
        default:
          alert('Select report type');
      }
    } catch (error) {
      alert('Report generation failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page reports-page">
      <div className="page-header">
        <h1>Reports & Exports</h1>
        <p>Generate PDF, Excel, and CSV reports</p>
      </div>

      <div className="section-card">
        <h3>Generate Report</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Report Type</label>
            <select 
              name="reportType" 
              value={filters.reportType} 
              onChange={handleFilterChange}
              className="form-control"
            >
              <option value="transactions-pdf">Transactions PDF</option>
              <option value="transactions-excel">Transactions Excel</option>
              <option value="tax">Tax Report (GST)</option>
              <option value="audit">Audit Logs CSV</option>
            </select>
          </div>
          
          {['transactions-pdf', 'transactions-excel'].includes(filters.reportType) && (
            <>
              <div className="form-group">
                <label>User ID (optional)</label>
                <input
                  name="userId"
                  value={filters.userId}
                  onChange={handleFilterChange}
                  className="form-control"
                  placeholder="Leave empty for all"
                />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={filters.startDate}
                  onChange={handleFilterChange}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={filters.endDate}
                  onChange={handleFilterChange}
                  className="form-control"
                />
              </div>
            </>
          )}
          
          {filters.reportType === 'tax' && (
            <div className="form-group">
              <label>Period</label>
              <select name="period" value={filters.period} onChange={handleFilterChange} className="form-control">
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
                <option value="quarter">Quarterly</option>
              </select>
            </div>
          )}
        </div>
        
        <button 
          className="btn btn-primary" 
          onClick={generateReport}
          disabled={loading}
        >
          {loading ? 'Generating...' : 'Generate & Download'}
        </button>
      </div>

      <div className="reports-preview">
        <h3>Recent Reports</h3>
        <div className="empty-text">
          Generated reports will appear here for quick access.
        </div>
      </div>
    </div>
  );
};

export default Reports;


import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { getAllPayments, getAllTransactions, getUserPayments } from './paymentService';

import { getAllUsers } from './authService';
import { getAllActivityLogs } from './authService';
import { getAllDisputes } from './disputeService';
import { getPendingMerchants } from './merchantService';
import { dateFnsFormat } from 'date-fns'; // Assume date-fns available

const generateHeader = (doc, title, dateRange = '') => {
  doc.setFontSize(20);
  doc.text(title, 20, 30);
  doc.setFontSize(12);
  doc.text(`Generated: ${new Date().toLocaleString()} ${dateRange}`, 20, 45);
};

export const generateTransactionStatementPDF = (userId = null, startDate = null, endDate = null) => {
  const payments = userId ? getUserPayments(userId) : getAllPayments();
  const filteredPayments = payments.filter(p => {
    const date = new Date(p.createdAt);
    return (!startDate || date >= new Date(startDate)) && (!endDate || date <= new Date(endDate));
  });

  const doc = new jsPDF();
  generateHeader(doc, 'Transaction Statement');

  let y = 60;
  doc.setFontSize(10);
  doc.text(['ID', 'Date', 'Amount', 'Method', 'Status', 'Customer'], 20, y);
  y += 10;

  filteredPayments.forEach((payment, index) => {
    if (y > 280) {
      doc.addPage();
      y = 30;
    }
    
    doc.text([
      payment.id.slice(-8),
      new Date(payment.createdAt).toLocaleDateString(),
      `₹${payment.amount.toFixed(2)}`,
      payment.method,
      payment.status,
      payment.userId.slice(-8)
    ], 20, y);
    y += 8;
  });

  const total = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
  doc.setFontSize(12);
  doc.text(`Total: ₹${total.toFixed(2)}`, 20, y + 10);

  return doc;
};

export const generateTaxReportPDF = (period = 'quarter') => {
  const payments = getAllPayments();
  const doc = new jsPDF();
  generateHeader(doc, 'GST Tax Report - Q1 2024');

  let y = 60;
  doc.text(['Date', 'Invoice ID', 'Customer', 'Taxable Amount', 'GST (18%)'], 20, y);
  y += 10;

  // Demo tax data
  const taxData = payments.slice(0, 10).map(p => ({
    date: new Date(p.createdAt).toLocaleDateString(),
    id: p.id.slice(-8),
    customer: p.userId.slice(-8),
    taxable: p.amount.toFixed(2),
    gst: (p.amount * 0.18).toFixed(2)
  }));

  taxData.forEach(item => {
    if (y > 280) {
      doc.addPage();
      y = 30;
    }
    doc.text([item.date, item.id, item.customer, item.taxable, item.gst], 20, y);
    y += 8;
  });

  const totalGST = taxData.reduce((sum, item) => sum + parseFloat(item.gst), 0);
  doc.text(`Total GST Liability: ₹${totalGST.toFixed(2)}`, 20, y + 10);

  return doc;
};

export const generateAuditLogCSV = () => {
  const logs = getAllActivityLogs();
  const data = logs.map(log => ({
    Timestamp: new Date(log.timestamp).toLocaleString(),
    UserID: log.userId,
    Action: log.action,
    IP: log.ipAddress,
    Details: JSON.stringify(log.details)
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Audit Logs');
  return XLSX.write(wb, { type: 'array' });
};

export const generateTransactionExcel = (userId = null) => {
  const payments = userId ? getUserPayments(userId) : getAllPayments();
  const data = payments.map(p => ({
    ID: p.id,
    Date: new Date(p.createdAt).toLocaleString(),
    Amount: p.amount,
    Currency: p.currency,
    Method: p.method,
    Status: p.status,
    CustomerID: p.userId,
    GatewayRef: p.gatewayResponse?.gatewayRef || ''
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
  return XLSX.write(wb, { type: 'array' });
};

export const downloadReport = (reportData, filename) => {
  const blob = new Blob([reportData], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const generatePDFReport = async (reportType, filters = {}) => {
  let doc;
  switch (reportType) {
    case 'transactions':
      doc = generateTransactionStatementPDF(filters.userId, filters.startDate, filters.endDate);
      break;
    case 'tax':
      doc = generateTaxReportPDF(filters.period);
      break;
    default:
      doc = new jsPDF();
  }
  return doc;
};


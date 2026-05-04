import { jsPDF } from 'jspdf';
import { v4 as uuidv4 } from 'uuid';
import { STORAGE_KEYS } from '../utils/constants';

const getInvoices = () => {
  const invoices = localStorage.getItem(STORAGE_KEYS.INVOICES);
  return invoices ? JSON.parse(invoices) : [];
};

const saveInvoices = (invoices) => {
  localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
};

export const generateInvoice = (payment, user) => {
  const invoiceId = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const doc = new jsPDF();

  // Header
  doc.setFontSize(22);
  doc.setTextColor(33, 37, 41);
  doc.text('INVOICE', 105, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`Invoice #: ${invoiceId}`, 20, 40);
  doc.text(
    `Date: ${new Date(payment.createdAt).toLocaleDateString()}`,
    20,
    48
  );
  doc.text(
    `Time: ${new Date(payment.createdAt).toLocaleTimeString()}`,
    20,
    56
  );

  // Company Info
  doc.setFontSize(14);
  doc.setTextColor(33, 37, 41);
  doc.text('SecurePay Inc.', 140, 40);
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('123 Finance Street', 140, 46);
  doc.text('Mumbai, Maharashtra 400001', 140, 52);
  doc.text('GST: 27AABCU9603R1ZX', 140, 58);

  // Customer Info
  doc.setFontSize(12);
  doc.setTextColor(33, 37, 41);
  doc.text('Bill To:', 20, 75);
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text(user.name, 20, 83);
  doc.text(user.email, 20, 90);

  // Payment Details Table
  doc.setFillColor(240, 240, 240);
  doc.rect(20, 105, 170, 10, 'F');
  doc.setFontSize(11);
  doc.setTextColor(33, 37, 41);
  doc.text('Description', 25, 112);
  doc.text('Method', 90, 112);
  doc.text('Status', 130, 112);
  doc.text('Amount', 170, 112);

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(payment.description || 'Payment Transaction', 25, 125);
  doc.text(payment.method, 90, 125);
  doc.text(payment.status, 130, 125);
  doc.text(`${payment.currency} ${payment.amount.toFixed(2)}`, 170, 125);

  // Totals
  doc.setDrawColor(200, 200, 200);
  doc.line(20, 140, 190, 140);
  doc.setFontSize(12);
  doc.setTextColor(33, 37, 41);
  doc.text('Subtotal:', 130, 152);
  doc.text(`${payment.currency} ${payment.amount.toFixed(2)}`, 170, 152);
  doc.text('Tax (0%):', 130, 162);
  doc.text(`${payment.currency} 0.00`, 170, 162);
  doc.setFontSize(14);
  doc.setTextColor(0, 100, 0);
  doc.text('Total:', 130, 178);
  doc.text(`${payment.currency} ${payment.amount.toFixed(2)}`, 170, 178);

  // Footer
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(
    'Thank you for your business! This is a computer-generated invoice.',
    105,
    280,
    { align: 'center' }
  );
  doc.text(
    `Gateway Ref: ${payment.gatewayResponse?.gatewayRef || 'N/A'}`,
    105,
    286,
    { align: 'center' }
  );

  const pdfBlob = doc.output('blob');
  const pdfUrl = URL.createObjectURL(pdfBlob);

  const invoice = {
    id: uuidv4(),
    invoiceId,
    paymentId: payment.id,
    userId: payment.userId,
    amount: payment.amount,
    currency: payment.currency,
    status: payment.status,
    generatedAt: new Date().toISOString(),
    pdfUrl,
    pdfBlob: pdfBlob,
  };

  const invoices = getInvoices();
  invoices.push(invoice);
  saveInvoices(invoices);

  // Update payment with invoice reference
  const payments = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
  const paymentIndex = payments.findIndex((p) => p.id === payment.id);
  if (paymentIndex !== -1) {
    payments[paymentIndex].invoiceId = invoice.id;
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
  }

  return invoice;
};

export const getUserInvoices = (userId) => {
  const invoices = getInvoices();
  return invoices
    .filter((inv) => inv.userId === userId)
    .sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt));
};

export const getAllInvoices = () => {
  const invoices = getInvoices();
  return invoices.sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt)
  );
};

export const downloadInvoice = (invoice) => {
  const link = document.createElement('a');
  link.href = invoice.pdfUrl;
  link.download = `Invoice_${invoice.invoiceId}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  createPayment,
  processPayment,
  getUserPayments,
  getAllPayments,
  getPaymentById,
  getUserTransactions,
  getAllTransactions,
  initiateRefund,
  getPaymentStats,
} from '../services/paymentService';
import { analyzeTransaction } from '../services/fraudDetectionService';
import { generateInvoice, getUserInvoices, getAllInvoices } from '../services/invoiceService';
import { useAuth } from './AuthContext';

const PaymentContext = createContext();

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};

export const PaymentProvider = ({ children }) => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshPayments = useCallback(() => {
    if (!user) return;
    const data = user.role === 'admin' ? getAllPayments() : getUserPayments(user.id);
    setPayments(data);
  }, [user]);

  const refreshTransactions = useCallback(() => {
    if (!user) return;
    const data = user.role === 'admin' ? getAllTransactions() : getUserTransactions(user.id);
    setTransactions(data);
  }, [user]);

  const refreshInvoices = useCallback(() => {
    if (!user) return;
    const data = user.role === 'admin' ? getAllInvoices() : getUserInvoices(user.id);
    setInvoices(data);
  }, [user]);

  const refreshStats = useCallback(() => {
    if (!user) return;
    const data = getPaymentStats(user.role === 'admin' ? null : user.id);
    setStats(data);
  }, [user]);

  const addPayment = async (paymentData) => {
    setLoading(true);
    try {
      const payment = await createPayment(user.id, paymentData);
      // Run fraud analysis on the new payment
      const risk = analyzeTransaction(payment, user.id);
      payment.fraudScore = risk.score;
      payment.fraudFlags = risk.flags;
      refreshPayments();
      refreshStats();
      return { payment, risk };
    } finally {
      setLoading(false);
    }
  };

  const executePayment = async (paymentId) => {
    setLoading(true);
    try {
      const result = await processPayment(paymentId);
      refreshPayments();
      refreshTransactions();
      refreshStats();
      return result;
    } finally {
      setLoading(false);
    }
  };

  const processRefund = async (paymentId, refundAmount) => {
    setLoading(true);
    try {
      const result = await initiateRefund(paymentId, refundAmount);
      refreshPayments();
      refreshTransactions();
      refreshStats();
      return result;
    } finally {
      setLoading(false);
    }
  };

  const createInvoice = async (paymentId) => {
    setLoading(true);
    try {
      const payment = getPaymentById(paymentId);
      const invoice = generateInvoice(payment, user);
      refreshInvoices();
      return invoice;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    payments,
    transactions,
    invoices,
    stats,
    loading,
    refreshPayments,
    refreshTransactions,
    refreshInvoices,
    refreshStats,
    addPayment,
    executePayment,
    processRefund,
    createInvoice,
  };

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>;
};


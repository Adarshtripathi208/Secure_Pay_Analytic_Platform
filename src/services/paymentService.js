import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { STORAGE_KEYS, PAYMENT_STATUS, TRANSACTION_TYPES, ACTIVITY_ACTIONS } from '../utils/constants';

const getPayments = () => {
  const payments = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
  return payments ? JSON.parse(payments) : [];
};

const savePayments = (payments) => {
  localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
};

const getTransactions = () => {
  const transactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  return transactions ? JSON.parse(transactions) : [];
};

const saveTransactions = (transactions) => {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
};

const getActivityLogs = () => {
  const logs = localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS);
  return logs ? JSON.parse(logs) : [];
};

const saveActivityLogs = (logs) => {
  localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(logs));
};

const logActivity = (userId, action, details = {}) => {
  const logs = getActivityLogs();
  logs.push({
    id: uuidv4(),
    userId,
    action,
    timestamp: new Date().toISOString(),
    ipAddress: '127.0.0.1',
    details,
  });
  saveActivityLogs(logs);
};

// Simulate payment gateway processing
const simulateGateway = async (paymentData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const random = Math.random();
      if (random > 0.15) {
        resolve({
          success: true,
          gatewayRef: `GW${Date.now()}${Math.floor(Math.random() * 1000)}`,
          message: 'Payment processed successfully',
        });
      } else if (random > 0.05) {
        resolve({
          success: false,
          gatewayRef: null,
          message: 'Insufficient funds or card declined',
        });
      } else {
        resolve({
          success: false,
          gatewayRef: null,
          message: 'Gateway timeout - please retry',
        });
      }
    }, 1500 + Math.random() * 1000);
  });
};

export const createPayment = async (userId, paymentData) => {
  const payment = {
    id: uuidv4(),
    userId,
    amount: parseFloat(paymentData.amount),
    currency: paymentData.currency || 'INR',
    method: paymentData.method,
    status: PAYMENT_STATUS.PENDING,
    description: paymentData.description || '',
    cardLastFour: paymentData.cardNumber
      ? paymentData.cardNumber.slice(-4)
      : null,
    upiId: paymentData.upiId || null,
    bankName: paymentData.bankName || null,
    walletName: paymentData.walletName || null,
    gatewayResponse: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    invoiceId: null,
  };

  const payments = getPayments();
  payments.push(payment);
  savePayments(payments);

  logActivity(userId, ACTIVITY_ACTIONS.PAYMENT_CREATED, {
    paymentId: payment.id,
    amount: payment.amount,
    method: payment.method,
  });

  return payment;
};

export const processPayment = async (paymentId) => {
  const payments = getPayments();
  const payment = payments.find((p) => p.id === paymentId);
  if (!payment) throw new Error('Payment not found');

  const gatewayResponse = await simulateGateway(payment);

  payment.status = gatewayResponse.success
    ? PAYMENT_STATUS.SUCCESS
    : PAYMENT_STATUS.FAILED;
  payment.gatewayResponse = gatewayResponse;
  payment.updatedAt = new Date().toISOString();
  savePayments(payments);

  // Create transaction record
  const transaction = {
    id: uuidv4(),
    paymentId: payment.id,
    userId: payment.userId,
    type: TRANSACTION_TYPES.PAYMENT,
    amount: payment.amount,
    status: payment.status,
    timestamp: new Date().toISOString(),
    metadata: {
      method: payment.method,
      gatewayRef: gatewayResponse.gatewayRef,
      message: gatewayResponse.message,
    },
  };

  const transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);

  logActivity(payment.userId, ACTIVITY_ACTIONS.PAYMENT_PROCESSED, {
    paymentId,
    status: payment.status,
    gatewayRef: gatewayResponse.gatewayRef,
  });

  return { payment, transaction };
};

export const getUserPayments = (userId) => {
  const payments = getPayments();
  return payments
    .filter((p) => p.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const getAllPayments = () => {
  const payments = getPayments();
  return payments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const getPaymentById = (paymentId) => {
  const payments = getPayments();
  return payments.find((p) => p.id === paymentId);
};

export const getUserTransactions = (userId) => {
  const transactions = getTransactions();
  return transactions
    .filter((t) => t.userId === userId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

export const getAllTransactions = () => {
  const transactions = getTransactions();
  return transactions.sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );
};

export const initiateRefund = async (paymentId, refundAmount) => {
  const payments = getPayments();
  const payment = payments.find((p) => p.id === paymentId);
  if (!payment) throw new Error('Payment not found');
  if (payment.status !== PAYMENT_STATUS.SUCCESS) {
    throw new Error('Only successful payments can be refunded');
  }
  if (refundAmount > payment.amount) {
    throw new Error('Refund amount cannot exceed payment amount');
  }

  payment.status = PAYMENT_STATUS.REFUNDED;
  payment.updatedAt = new Date().toISOString();
  savePayments(payments);

  const transaction = {
    id: uuidv4(),
    paymentId: payment.id,
    userId: payment.userId,
    type: TRANSACTION_TYPES.REFUND,
    amount: refundAmount,
    status: PAYMENT_STATUS.REFUNDED,
    timestamp: new Date().toISOString(),
    metadata: {
      originalAmount: payment.amount,
      refundAmount,
      method: payment.method,
    },
  };

  const transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);

  logActivity(payment.userId, ACTIVITY_ACTIONS.REFUND_INITIATED, {
    paymentId,
    refundAmount,
  });

  return { payment, transaction };
};

export const getPaymentStats = (userId) => {
  const payments = getPayments();
  const userPayments = userId ? payments.filter((p) => p.userId === userId) : payments;

  const stats = {
    total: userPayments.length,
    totalAmount: userPayments.reduce((sum, p) => sum + p.amount, 0),
    success: userPayments.filter((p) => p.status === PAYMENT_STATUS.SUCCESS).length,
    pending: userPayments.filter((p) => p.status === PAYMENT_STATUS.PENDING).length,
    failed: userPayments.filter((p) => p.status === PAYMENT_STATUS.FAILED).length,
    refunded: userPayments.filter((p) => p.status === PAYMENT_STATUS.REFUNDED).length,
    successAmount: userPayments
      .filter((p) => p.status === PAYMENT_STATUS.SUCCESS)
      .reduce((sum, p) => sum + p.amount, 0),
  };

  return stats;
};

export const getRevenueByPeriod = (startDate, endDate) => {
  const payments = getPayments().filter(p => {
    const date = new Date(p.createdAt);
    return date >= startDate && date <= endDate && p.status === PAYMENT_STATUS.SUCCESS;
  });

  const dailyRevenue = {};
  payments.forEach(p => {
    const dateKey = format(new Date(p.createdAt), 'yyyy-MM-dd');
    dailyRevenue[dateKey] = (dailyRevenue[dateKey] || 0) + p.amount;
  });

  return Object.entries(dailyRevenue)
    .map(([date, amount]) => ({ date, amount: parseFloat(amount.toFixed(2)) }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
};

export const getSuccessFailureRatio = (startDate, endDate) => {
  const payments = getPayments().filter(p => {
    const date = new Date(p.createdAt);
    return date >= startDate && date <= endDate;
  });

  const success = payments.filter(p => p.status === PAYMENT_STATUS.SUCCESS).length;
  const failed = payments.filter(p => p.status === PAYMENT_STATUS.FAILED).length;
  const total = success + failed;
  const ratio = total > 0 ? ((success / total) * 100).toFixed(1) : 0;

  return { success, failed, total, ratio: parseFloat(ratio) };
};

export const getTopPaymentMethods = (startDate, endDate) => {
  const payments = getPayments().filter(p => {
    const date = new Date(p.createdAt);
    return date >= startDate && date <= endDate;
  });

  const methodCounts = {};
  const methodAmounts = {};
  payments.forEach(p => {
    methodCounts[p.method] = (methodCounts[p.method] || 0) + 1;
    methodAmounts[p.method] = (methodAmounts[p.method] || 0) + p.amount;
  });

  return Object.entries(methodCounts)
    .map(([method, count]) => ({
      method,
      count,
      totalAmount: methodAmounts[method],
      percentage: ((count / payments.length) * 100).toFixed(1)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
};

export const getRefundTrends = (startDate, endDate) => {
  const payments = getPayments().filter(p => {
    const date = new Date(p.updatedAt);
    return date >= startDate && date <= endDate && p.status === PAYMENT_STATUS.REFUNDED;
  });

  const monthlyRefunds = {};
  payments.forEach(p => {
    const monthKey = format(new Date(p.updatedAt), 'yyyy-MM');
    monthlyRefunds[monthKey] = (monthlyRefunds[monthKey] || 0) + p.amount;
  });

  return Object.entries(monthlyRefunds)
    .map(([month, amount]) => ({ month, amount: parseFloat(amount.toFixed(2)) }))
    .sort((a, b) => a.month.localeCompare(b.month));
};

export const getCustomerMetrics = () => {
  const payments = getPayments();
  const userMetrics = {};

  payments.forEach(p => {
    if (!userMetrics[p.userId]) {
      userMetrics[p.userId] = { totalAmount: 0, transactionCount: 0, successRate: 0 };
    }
    userMetrics[p.userId].totalAmount += p.amount;
    userMetrics[p.userId].transactionCount += 1;
  });

  // Calculate success rate
  Object.values(userMetrics).forEach(metric => {
    const userPayments = payments.filter(p => p.userId === metric.userId);
    const success = userPayments.filter(p => p.status === PAYMENT_STATUS.SUCCESS).length;
    metric.successRate = metric.transactionCount > 0 ? ((success / metric.transactionCount) * 100).toFixed(1) : 0;
  });

  return Object.entries(userMetrics)
    .map(([userId, metrics]) => ({ userId, ...metrics }))
    .sort((a, b) => b.totalAmount - a.totalAmount)
    .slice(0, 10);
};

export const getMerchantPerformance = () => {
  const payments = getPayments().filter(p => p.userId === 'merchant1'); // Demo merchant
  const stats = getPaymentStats('merchant1');
  return {
    totalVolume: stats.totalAmount,
    successRate: ((stats.success / stats.total) * 100).toFixed(1),
    avgTransaction: stats.total > 0 ? (stats.totalAmount / stats.total).toFixed(2) : 0,
    payments
  };
};


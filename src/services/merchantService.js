import { v4 as uuidv4 } from 'uuid';
import { STORAGE_KEYS, ROLES, ACTIVITY_ACTIONS } from '../utils/constants';
import { getAllPayments, getAllTransactions } from './paymentService';
import { getAllUsers } from './authService';

const getMerchants = () => {
  const users = getAllUsers();
  return users.filter(u => u.role === ROLES.MERCHANT);
};

export const getMerchantProfile = (userId) => {
  const users = getAllUsers();
  return users.find(u => u.id === userId);
};

export const submitMerchantOnboarding = async (userId, merchantData) => {
  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) throw new Error('User not found');

  users[userIndex] = {
    ...users[userIndex],
    ...merchantData,
    merchantStatus: 'pending',
    commissionRate: merchantData.commissionRate || 2.5,
    totalVolume: 0,
    totalPayouts: 0,
    settlementThreshold: merchantData.settlementThreshold || 10000,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  
  return users[userIndex];
};

export const approveMerchant = (merchantId) => {
  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.id === merchantId);
  if (userIndex === -1) throw new Error('Merchant not found');

  users[userIndex].merchantStatus = 'verified';
  users[userIndex].updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  
  return users[userIndex];
};

export const rejectMerchant = (merchantId, reason) => {
  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.id === merchantId);
  if (userIndex === -1) throw new Error('Merchant not found');

  users[userIndex].merchantStatus = 'rejected';
  users[userIndex].rejectionReason = reason;
  users[userIndex].updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  
  return users[userIndex];
};

export const getPendingMerchants = () => {
  const merchants = getMerchants();
  return merchants.filter(m => m.merchantStatus === 'pending');
};

export const getMerchantPayments = (merchantId) => {
  const payments = getAllPayments();
  return payments.filter(p => p.merchantId === merchantId);
};

export const getMerchantTransactions = (merchantId) => {
  const transactions = getAllTransactions();
  return transactions.filter(t => t.merchantId === merchantId);
};

export const calculateCommission = (transactions, rate = 2.5) => {
  const totalVolume = transactions.reduce((sum, t) => sum + t.amount, 0);
  const commission = totalVolume * (rate / 100);
  return {
    totalVolume,
    commission,
    netPayout: totalVolume - commission,
  };
};

export const getSettlementReport = (merchantId, period = 'month') => {
  const transactions = getMerchantTransactions(merchantId);
  const now = new Date();
  let startDate;

  switch (period) {
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }

  const periodTransactions = transactions.filter(t => new Date(t.timestamp) > startDate);
  const commissionData = calculateCommission(periodTransactions);
  
  return {
    period,
    ...commissionData,
    transactions: periodTransactions.length,
    pendingSettlement: commissionData.netPayout > 10000 ? commissionData.netPayout : 0,
  };
};

export const requestSettlement = (merchantId) => {
  const profile = getMerchantProfile(merchantId);
  if (profile.totalVolume < profile.settlementThreshold) {
    throw new Error('Minimum settlement threshold not met');
  }

  // Simulate settlement processing
  profile.totalPayouts += profile.totalVolume;
  profile.totalVolume = 0;
  profile.updatedAt = new Date().toISOString();

  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.id === merchantId);
  users[userIndex] = profile;
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

  return profile;
};


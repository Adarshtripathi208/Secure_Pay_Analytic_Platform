import { getAllUsers } from './authService';
import { getPendingMerchants, approveMerchant, rejectMerchant } from './merchantService';
import { getAllDisputes, updateDisputeStatus } from './disputeService';
import { getAllPayments, initiateRefund } from './paymentService';
import { STORAGE_KEYS, ROLES } from '../utils/constants';

export const suspendUser = (userId) => {
  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) throw new Error('User not found');

  users[userIndex].status = 'suspended';
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return users[userIndex];
};

export const activateUser = (userId) => {
  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) throw new Error('User not found');

  users[userIndex].status = 'active';
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return users[userIndex];
};

export const changeUserRole = (userId, newRole) => {
  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) throw new Error('User not found');

  users[userIndex].role = newRole;
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return users[userIndex];
};

export const getSystemStats = () => {
  const users = getAllUsers();
  const pendingMerchants = getPendingMerchants().length;
  const payments = getAllPayments();
  
  return {
    totalUsers: users.length,
    activeUsers: users.filter(u => u.status !== 'suspended').length,
    suspendedUsers: users.filter(u => u.status === 'suspended').length,
    pendingMerchants,
    totalPayments: payments.length,
    totalVolume: payments.reduce((sum, p) => sum + p.amount, 0),
  };
};

export const getAdminDisputes = () => getAllDisputes();

export const resolveDispute = (disputeId, status, adminNote) => {
  return updateDisputeStatus(disputeId, status, adminNote);
};

export const getAdminTransactions = () => getAllPayments();

export const adminRefund = (paymentId, amount) => {
  return initiateRefund(paymentId, amount);
};

export const getGlobalConfig = () => {
  return JSON.parse(localStorage.getItem('globalConfig') || '{}');
};

export const updateGlobalConfig = (config) => {
  localStorage.setItem('globalConfig', JSON.stringify(config));
  return config;
};


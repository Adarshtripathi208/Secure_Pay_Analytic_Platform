import { v4 as uuidv4 } from 'uuid';
import { STORAGE_KEYS, ACTIVITY_ACTIONS } from '../utils/constants';
import { getUserPayments, getUserTransactions } from './paymentService';
import { getUserInvoices } from '../services/invoiceService';

const getCustomerProfiles = () => {
  const profiles = localStorage.getItem(STORAGE_KEYS.CUSTOMER_PROFILES);
  return profiles ? JSON.parse(profiles) : {};
};

const saveCustomerProfiles = (profiles) => {
  localStorage.setItem(STORAGE_KEYS.CUSTOMER_PROFILES, JSON.stringify(profiles));
};

export const getSavedMethods = (userId) => {
  const profiles = getCustomerProfiles();
  return profiles[userId]?.savedMethods || [];
};

export const addSavedPaymentMethod = async (userId, methodData) => {
  const profiles = getCustomerProfiles();
  if (!profiles[userId]) {
    profiles[userId] = { savedMethods: [], billingAddress: {}, notifications: [] };
  }
  
  const method = {
    id: uuidv4(),
    type: methodData.type,
    ...(methodData.type === 'card' && { lastFour: methodData.lastFour, expiry: methodData.expiry }),
    ...(methodData.type === 'upi' && { upiId: methodData.upiId }),
    ...(methodData.type === 'wallet' && { walletId: methodData.walletId }),
    isDefault: false,
    createdAt: new Date().toISOString(),
  };

  profiles[userId].savedMethods.unshift(method);
  saveCustomerProfiles(profiles);
  
  return method;
};

export const deleteSavedPaymentMethod = async (userId, methodId) => {
  const profiles = getCustomerProfiles();
  if (!profiles[userId]) return;
  
  profiles[userId].savedMethods = profiles[userId].savedMethods.filter(m => m.id !== methodId);
  saveCustomerProfiles(profiles);
};

export const setDefaultPaymentMethod = async (userId, methodId) => {
  const profiles = getCustomerProfiles();
  if (!profiles[userId]) return;
  
  profiles[userId].savedMethods.forEach(m => m.isDefault = false);
  const method = profiles[userId].savedMethods.find(m => m.id === methodId);
  if (method) method.isDefault = true;
  
  saveCustomerProfiles(profiles);
};

export const updateProfile = async (userId, updates) => {
  const profiles = getCustomerProfiles();
  if (!profiles[userId]) profiles[userId] = {};
  
  profiles[userId] = { ...profiles[userId], ...updates, updatedAt: new Date().toISOString() };
  saveCustomerProfiles(profiles);
  
  return profiles[userId];
};

export const getBillingDetails = (userId) => {
  const payments = getUserPayments(userId);
  const invoices = getUserInvoices(userId);
  
  const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);
  const successfulPayments = payments.filter(p => p.status === 'Success');
  
  return {
    totalSpent,
    successfulPayments: successfulPayments.length,
    successRate: payments.length > 0 ? (successfulPayments.length / payments.length * 100).toFixed(1) : 0,
    invoices,
    payments
  };
};

export const addNotification = (userId, type, message) => {
  const profiles = getCustomerProfiles();
  if (!profiles[userId]) profiles[userId] = { notifications: [] };
  
  const notification = {
    id: uuidv4(),
    type,
    message,
    read: false,
    timestamp: new Date().toISOString(),
  };
  
  profiles[userId].notifications.unshift(notification);
  // Limit to 50 notifications
  profiles[userId].notifications = profiles[userId].notifications.slice(0, 50);
  saveCustomerProfiles(profiles);
  
  return notification;
};

export const markNotificationRead = (userId, notificationId) => {
  const profiles = getCustomerProfiles();
  if (!profiles[userId]) return;
  
  const notification = profiles[userId].notifications.find(n => n.id === notificationId);
  if (notification) {
    notification.read = true;
    saveCustomerProfiles(profiles);
  }
};

export const getNotifications = (userId) => {
  const profiles = getCustomerProfiles();
  return profiles[userId]?.notifications || [];
};

export const getCustomerProfile = (userId) => {
  const profile = getCustomerProfiles()[userId];
  return profile || {};
};


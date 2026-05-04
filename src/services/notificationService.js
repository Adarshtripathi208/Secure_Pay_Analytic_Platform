import { v4 as uuidv4 } from 'uuid';
import { STORAGE_KEYS } from '../utils/constants';
import { addNotification as customerAddNotification } from './customerService';

const getGlobalNotifications = () => {
  const notifications = localStorage.getItem(STORAGE_KEYS.GLOBAL_NOTIFICATIONS);
  return notifications ? JSON.parse(notifications) : [];
};

const saveGlobalNotifications = (notifications) => {
  localStorage.setItem(STORAGE_KEYS.GLOBAL_NOTIFICATIONS, JSON.stringify(notifications));
};

export const addSystemNotification = (userId, type, message) => {
  // Add to customer-specific notifications
  customerAddNotification(userId, type, message);
};

export const markAllRead = (userId) => {
  // Implementation in customerService
};

export const NOTIFICATION_TYPES = {
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  REFUND_PROCESSED: 'REFUND_PROCESSED',
  DISPUTE_UPDATE: 'DISPUTE_UPDATE',
  FRAUD_ALERT: 'FRAUD_ALERT',
  INVOICE_READY: 'INVOICE_READY',
  PROFILE_UPDATE: 'PROFILE_UPDATE',
};


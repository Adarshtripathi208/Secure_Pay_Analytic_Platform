import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { usePayment } from './PaymentContext';
import {
  getCustomerProfile,
  updateProfile,
  addSavedPaymentMethod,
  deleteSavedPaymentMethod,
  setDefaultPaymentMethod,
  getBillingDetails,
  addNotification,
  markNotificationRead,
  getNotifications,
} from '../services/customerService';
import { getUserDisputes } from '../services/disputeService';

import { NOTIFICATION_TYPES } from '../services/notificationService';

const CustomerContext = createContext();

export const useCustomer = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomer must be used within a CustomerProvider');
  }
  return context;
};

export const CustomerProvider = ({ children }) => {
  const { user } = useAuth();
  const { payments, invoices } = usePayment();
  const [profile, setProfile] = useState({});
  const [savedMethods, setSavedMethods] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [billing, setBilling] = useState({});
  const [loading, setLoading] = useState(true);

  const refreshCustomerData = useCallback(() => {
    if (!user) return;
    setLoading(true);
    try {
      const customerProfile = getCustomerProfile(user.id);
      setProfile(customerProfile);
      setSavedMethods(customerProfile.savedMethods || []);
      setNotifications(getNotifications(user.id));
      setDisputes(getUserDisputes(user.id));
      setBilling(getBillingDetails(user.id));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshCustomerData();
  }, [refreshCustomerData]);

  const updateCustomerProfile = async (updates) => {
    const updatedProfile = await updateProfile(user.id, updates);
    setProfile(updatedProfile);
    return updatedProfile;
  };

  const addPaymentMethod = async (methodData) => {
    const method = await addSavedPaymentMethod(user.id, methodData);
    setSavedMethods([method, ...savedMethods]);
    return method;
  };

  const removePaymentMethod = async (methodId) => {
    await deleteSavedPaymentMethod(user.id, methodId);
    setSavedMethods(savedMethods.filter(m => m.id !== methodId));
  };

  const setDefaultMethod = async (methodId) => {
    await setDefaultPaymentMethod(user.id, methodId);
    setSavedMethods(savedMethods.map(m => ({ ...m, isDefault: m.id === methodId })));
  };

  const createNotification = (type, message) => {
    const notification = addNotification(user.id, type, message);
    setNotifications([notification, ...notifications]);
  };

  const markNotificationAsRead = (notificationId) => {
    markNotificationRead(user.id, notificationId);
    setNotifications(notifications.map(n => n.id === notificationId ? { ...n, read: true } : n));
  };

  const createDispute = async (disputeData) => {
    // Implementation will be in Profile/Disputes page
  };

  const value = {
    profile,
    savedMethods,
    notifications,
    disputes,
    billing,
    loading,
    refreshCustomerData,
    updateCustomerProfile,
    addPaymentMethod,
    removePaymentMethod,
    setDefaultMethod,
    createNotification,
    markNotificationAsRead,
    createDispute,
  };

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
};


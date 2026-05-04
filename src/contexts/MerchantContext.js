import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { usePayment } from './PaymentContext';
import {
  getMerchantProfile,
  submitMerchantOnboarding,
  approveMerchant,
  rejectMerchant,
  getPendingMerchants,
  getMerchantPayments,
  getMerchantTransactions,
  calculateCommission,
  getSettlementReport,
  requestSettlement,
} from '../services/merchantService';
import { ROLES } from '../utils/constants';

const MerchantContext = createContext();

export const useMerchant = () => {
  const context = useContext(MerchantContext);
  if (!context) {
    throw new Error('useMerchant must be used within a MerchantProvider');
  }
  return context;
};

export const MerchantProvider = ({ children }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [payments, setPayments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [commission, setCommission] = useState({ totalVolume: 0, commission: 0, netPayout: 0 });
  const [settlement, setSettlement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pendingMerchants, setPendingMerchants] = useState([]);

  const refreshMerchantData = useCallback(() => {
    if (!user || user.role !== ROLES.MERCHANT) return;
    
    setLoading(true);
    try {
      const merchantProfile = getMerchantProfile(user.id);
      setProfile(merchantProfile);
      
      const merchantPayments = getMerchantPayments(user.id);
      const merchantTransactions = getMerchantTransactions(user.id);
      setPayments(merchantPayments);
      setTransactions(merchantTransactions);
      
      const commData = calculateCommission(merchantTransactions);
      setCommission(commData);
      
      const settlData = getSettlementReport(user.id);
      setSettlement(settlData);
    } catch (error) {
      console.error('Merchant data refresh error:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const refreshAdminData = useCallback(() => {
    if (!user || user.role !== ROLES.ADMIN) return;
    const pending = getPendingMerchants();
    setPendingMerchants(pending);
  }, [user]);

  useEffect(() => {
    if (user) {
      if (user.role === ROLES.MERCHANT) {
        refreshMerchantData();
      } else if (user.role === ROLES.ADMIN) {
        refreshAdminData();
      }
    }
  }, [refreshMerchantData, refreshAdminData, user]);

  const onboardMerchant = async (merchantData) => {
    return await submitMerchantOnboarding(user.id, merchantData);
  };

  const requestSettlementPayout = async () => {
    if (commission.netPayout < profile?.settlementThreshold) {
      throw new Error('Settlement threshold not met');
    }
    const updatedProfile = requestSettlement(user.id);
    setProfile(updatedProfile);
    refreshMerchantData();
    return updatedProfile;
  };

  const adminApproveMerchant = async (merchantId) => {
    const approved = approveMerchant(merchantId);
    refreshAdminData();
    return approved;
  };

  const adminRejectMerchant = async (merchantId, reason) => {
    const rejected = rejectMerchant(merchantId, reason);
    refreshAdminData();
    return rejected;
  };

  const value = {
    profile,
    payments,
    transactions,
    commission,
    settlement,
    pendingMerchants,
    loading,
    refreshMerchantData,
    refreshAdminData,
    onboardMerchant,
    requestSettlementPayout,
    adminApproveMerchant,
    adminRejectMerchant,
    isMerchant: user?.role === ROLES.MERCHANT,
    isMerchantVerified: user?.role === ROLES.MERCHANT && user?.merchantStatus === 'verified',
  };

  return <MerchantContext.Provider value={value}>{children}</MerchantContext.Provider>;
};



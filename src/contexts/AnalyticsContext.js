import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { usePayment } from './PaymentContext';
import { useAuth } from './AuthContext';
import { 
  getRevenueByPeriod, 
  getSuccessFailureRatio, 
  getTopPaymentMethods, 
  getRefundTrends, 
  getCustomerMetrics,
  getMerchantPerformance
} from '../services/paymentService';
import { format, startOfWeek, startOfMonth, subDays, subWeeks, subMonths } from 'date-fns';

const AnalyticsContext = createContext();

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within AnalyticsProvider');
  }
  return context;
};

export const AnalyticsProvider = ({ children }) => {
  const { payments, transactions, refreshPayments, refreshTransactions, stats } = usePayment();
  const { user } = useAuth();
  const [revenueData, setRevenueData] = useState([]);
  const [topMethods, setTopMethods] = useState([]);
  const [refundTrends, setRefundTrends] = useState([]);
  const [successRatio, setSuccessRatio] = useState({ success: 0, failure: 0, ratio: 0 });
  const [customerMetrics, setCustomerMetrics] = useState([]);
  const [merchantPerformance, setMerchantPerformance] = useState([]);
  const [period, setPeriod] = useState('week'); // 'day', 'week', 'month'
  const [loading, setLoading] = useState(false);

  const refreshAnalytics = useCallback(() => {
    setLoading(true);
    try {
      const endDate = new Date();
      let startDate;
      switch (period) {
        case 'week':
          startDate = startOfWeek(endDate);
          break;
        case 'month':
          startDate = startOfMonth(endDate);
          break;
        default:
          startDate = subDays(endDate, 7);
      }

      setRevenueData(getRevenueByPeriod(startDate, endDate));
      setTopMethods(getTopPaymentMethods(startDate, endDate));
      setRefundTrends(getRefundTrends(startDate, endDate));
      setSuccessRatio(getSuccessFailureRatio(startDate, endDate));
      setCustomerMetrics(getCustomerMetrics());
      if (user?.role === 'merchant') {
        setMerchantPerformance(getMerchantPerformance());
      }
    } finally {
      setLoading(false);
    }
  }, [period, user?.role]);

  useEffect(() => {
    if (payments.length > 0) {
      refreshAnalytics();
    }
  }, [refreshAnalytics, payments]);

  const setPeriodFilter = (newPeriod) => {
    setPeriod(newPeriod);
  };

  const value = {
    revenueData,
    topMethods,
    refundTrends,
    successRatio,
    customerMetrics,
    merchantPerformance,
    period,
    loading,
    refreshAnalytics,
    setPeriodFilter,
    stats
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};


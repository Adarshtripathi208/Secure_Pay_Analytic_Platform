import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  getAllFraudAlerts,
  getUserFraudAlerts,
  getFraudStats,
  getRecentLoginAttempts,
  resolveFraudAlert,
  dismissFraudAlert,
  getUserRiskProfile,
} from '../services/fraudDetectionService';
import { useAuth } from './AuthContext';

const FraudContext = createContext();

export const useFraud = () => {
  const context = useContext(FraudContext);
  if (!context) {
    throw new Error('useFraud must be used within a FraudProvider');
  }
  return context;
};

export const FraudProvider = ({ children }) => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loginAttempts, setLoginAttempts] = useState([]);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef(null);

  const refreshAlerts = useCallback(() => {
    if (!user) return;
    const data = user.role === 'admin' ? getAllFraudAlerts() : getUserFraudAlerts(user.id);
    setAlerts(data);
  }, [user]);

  const refreshStats = useCallback(() => {
    setStats(getFraudStats());
  }, []);

  const refreshLoginAttempts = useCallback(() => {
    setLoginAttempts(getRecentLoginAttempts());
  }, []);

  const refreshFraudData = useCallback(() => {
    setLoading(true);
    refreshAlerts();
    refreshStats();
    refreshLoginAttempts();
    setLoading(false);
  }, [refreshAlerts, refreshStats, refreshLoginAttempts]);

  // Real-time polling every 10 seconds
  useEffect(() => {
    if (user) {
      refreshFraudData();
      intervalRef.current = setInterval(() => {
        refreshFraudData();
      }, 10000);
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [user, refreshFraudData]);

  const resolveAlert = (alertId) => {
    resolveFraudAlert(alertId, user?.id);
    refreshAlerts();
    refreshStats();
  };

  const dismissAlert = (alertId) => {
    dismissFraudAlert(alertId);
    refreshAlerts();
    refreshStats();
  };

  const getRiskProfile = (userId) => {
    return getUserRiskProfile(userId);
  };

  const value = {
    alerts,
    stats,
    loginAttempts,
    loading,
    refreshAlerts,
    refreshStats,
    refreshLoginAttempts,
    refreshFraudData,
    resolveAlert,
    dismissAlert,
    getRiskProfile,
  };

  return <FraudContext.Provider value={value}>{children}</FraudContext.Provider>;
};


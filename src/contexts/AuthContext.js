import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getCurrentUser,
  isAuthenticated,
  logoutUser,
  loginUser,
  registerUser,
  verifyOTP,
  resendOTP,
  toggleTwoFactor,
  generateTwoFactorCode,
  verifyTwoFactor,
} from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [twoFactorPending, setTwoFactorPending] = useState(null);

  useEffect(() => {
    const initAuth = () => {
      if (isAuthenticated()) {
        const currentUser = getCurrentUser();
        setUser(currentUser);
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const result = await loginUser(email, password);
      if (result.user.twoFactorEnabled) {
        const code = await generateTwoFactorCode(result.user.id);
        setTwoFactorPending({ userId: result.user.id, email, code });
        return { requiresTwoFactor: true, code };
      }
      setUser({
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        twoFactorEnabled: result.user.twoFactorEnabled,
      });
      return { success: true };
    } catch (error) {
      throw error;
    }
  };

  const verifyTwoFactorAuth = async (code) => {
    if (!twoFactorPending) throw new Error('No 2FA pending');
    await verifyTwoFactor(twoFactorPending.userId, code);
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setTwoFactorPending(null);
    return { success: true };
  };

  const register = async (userData) => {
    const result = await registerUser(userData);
    setPendingVerification({ userId: result.userId, email: userData.email, otp: result.otp });
    return result;
  };

  const verifyRegistrationOTP = async (otp) => {
    if (!pendingVerification) throw new Error('No pending verification');
    await verifyOTP(pendingVerification.userId, otp);
    setPendingVerification(null);
    return { success: true };
  };

  const resendVerificationOTP = async () => {
    if (!pendingVerification) throw new Error('No pending verification');
    const otp = await resendOTP(pendingVerification.userId);
    setPendingVerification({ ...pendingVerification, otp });
    return otp;
  };

  const toggle2FA = async (enable) => {
    if (!user) throw new Error('Not authenticated');
    await toggleTwoFactor(user.id, enable);
    setUser({ ...user, twoFactorEnabled: enable });
  };

  const logout = () => {
    logoutUser();
    setUser(null);
    setPendingVerification(null);
    setTwoFactorPending(null);
  };

  const value = {
    user,
    loading,
    isLoggedIn: !!user,
    pendingVerification,
    twoFactorPending,
    login,
    register,
    verifyRegistrationOTP,
    resendVerificationOTP,
    verifyTwoFactorAuth,
    toggle2FA,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


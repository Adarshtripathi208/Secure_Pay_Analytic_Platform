import { v4 as uuidv4 } from 'uuid';
import {
  hashPassword,
  comparePassword,
  generateOTP,
  generateSessionToken,
} from './encryptionService';
import { STORAGE_KEYS, ROLES, ACTIVITY_ACTIONS } from '../utils/constants';

const getUsers = () => {
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
};

const saveUsers = (users) => {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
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

export const registerUser = async (userData) => {
  const users = getUsers();
  const existingUser = users.find((u) => u.email === userData.email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  const passwordHash = await hashPassword(userData.password);
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const newUser = {
    id: uuidv4(),
    name: userData.name,
    email: userData.email,
    passwordHash,
    role: userData.role || ROLES.CUSTOMER,
    isVerified: false,
    merchantStatus: userData.role === ROLES.MERCHANT ? 'pending' : null,
    businessName: userData.businessName || null,
    businessType: userData.businessType || null,
    panNumber: userData.panNumber || null,
    gstin: userData.gstin || null,
    bankDetails: userData.bankDetails || null,
    commissionRate: userData.role === ROLES.MERCHANT ? 2.5 : null,
    totalVolume: 0,
    totalPayouts: 0,
    settlementThreshold: 10000,
    otpCode: otp,
    otpExpiry,
    twoFactorEnabled: false,
    twoFactorCode: null,
    createdAt: new Date().toISOString(),
    lastLogin: null,
  };


  users.push(newUser);
  saveUsers(users);
  logActivity(newUser.id, ACTIVITY_ACTIONS.REGISTER, { email: userData.email });

  return { userId: newUser.id, otp };
};

export const verifyOTP = async (userId, otp) => {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');

  if (user.otpCode !== otp) throw new Error('Invalid OTP');
  if (new Date() > new Date(user.otpExpiry)) throw new Error('OTP expired');

  user.isVerified = true;
  user.otpCode = null;
  user.otpExpiry = null;
  saveUsers(users);
  return true;
};

export const resendOTP = async (userId) => {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');

  const otp = generateOTP();
  user.otpCode = otp;
  user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  saveUsers(users);
  return otp;
};

export const loginUser = async (email, password) => {
  const users = getUsers();
  const user = users.find((u) => u.email === email);
  if (!user) throw new Error('Invalid email or password');

  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) throw new Error('Invalid email or password');

  if (!user.isVerified) throw new Error('Please verify your email first');

  user.lastLogin = new Date().toISOString();
  saveUsers(users);

  const sessionToken = generateSessionToken();
  const session = {
    token: sessionToken,
    userId: user.id,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  localStorage.setItem(
    STORAGE_KEYS.CURRENT_USER,
    JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
      merchantStatus: user.merchantStatus,
      businessName: user.businessName,
    })
  );


  logActivity(user.id, ACTIVITY_ACTIONS.LOGIN, { email });
  return { user, sessionToken };
};

export const verifyTwoFactor = async (userId, code) => {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');

  if (user.twoFactorCode !== code) throw new Error('Invalid 2FA code');
  if (new Date() > new Date(user.twoFactorCodeExpiry)) {
    throw new Error('2FA code expired');
  }

  user.twoFactorCode = null;
  user.twoFactorCodeExpiry = null;
  saveUsers(users);
  return true;
};

export const generateTwoFactorCode = async (userId) => {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');

  const code = generateOTP();
  user.twoFactorCode = code;
  user.twoFactorCodeExpiry = new Date(
    Date.now() + 5 * 60 * 1000
  ).toISOString();
  saveUsers(users);
  return code;
};

export const toggleTwoFactor = async (userId, enable) => {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');

  user.twoFactorEnabled = enable;
  saveUsers(users);

  const currentUser = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
  );
  currentUser.twoFactorEnabled = enable;
  localStorage.setItem(
    STORAGE_KEYS.CURRENT_USER,
    JSON.stringify(currentUser)
  );

  logActivity(
    userId,
    enable ? ACTIVITY_ACTIONS.TWO_FACTOR_ENABLED : ACTIVITY_ACTIONS.TWO_FACTOR_DISABLED
  );
  return true;
};

export const logoutUser = () => {
  const currentUser = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
  );
  if (currentUser) {
    logActivity(currentUser.id, ACTIVITY_ACTIONS.LOGOUT);
  }
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  localStorage.removeItem(STORAGE_KEYS.SESSION);
};

export const getCurrentUser = () => {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

export const isAuthenticated = () => {
  const session = localStorage.getItem(STORAGE_KEYS.SESSION);
  if (!session) return false;
  const parsed = JSON.parse(session);
  return new Date() < new Date(parsed.expiresAt);
};

export const hasRole = (role) => {
  const user = getCurrentUser();
  return user && user.role === role;
};

export const getAllUsers = () => {
  return getUsers();
};

export const getActivityLogsForUser = (userId) => {
  const logs = getActivityLogs();
  if (hasRole(ROLES.ADMIN)) return logs;
  return logs.filter((log) => log.userId === userId);
};

export const getAllActivityLogs = () => {
  return getActivityLogs();
};


import { v4 as uuidv4 } from 'uuid';
import { STORAGE_KEYS } from '../utils/constants';

const getFraudAlerts = () => {
  const alerts = localStorage.getItem(STORAGE_KEYS.FRAUD_ALERTS);
  return alerts ? JSON.parse(alerts) : [];
};

const saveFraudAlerts = (alerts) => {
  localStorage.setItem(STORAGE_KEYS.FRAUD_ALERTS, JSON.stringify(alerts));
};

const getLoginAttempts = () => {
  const attempts = localStorage.getItem(STORAGE_KEYS.LOGIN_ATTEMPTS);
  return attempts ? JSON.parse(attempts) : [];
};

const saveLoginAttempts = (attempts) => {
  localStorage.setItem(STORAGE_KEYS.LOGIN_ATTEMPTS, JSON.stringify(attempts));
};

const getRiskProfiles = () => {
  const profiles = localStorage.getItem(STORAGE_KEYS.RISK_PROFILES);
  return profiles ? JSON.parse(profiles) : {};
};

const saveRiskProfiles = (profiles) => {
  localStorage.setItem(STORAGE_KEYS.RISK_PROFILES, JSON.stringify(profiles));
};

const getDeviceFingerprints = () => {
  const fingerprints = localStorage.getItem(STORAGE_KEYS.DEVICE_FINGERPRINTS);
  return fingerprints ? JSON.parse(fingerprints) : {};
};

const saveDeviceFingerprints = (fingerprints) => {
  localStorage.setItem(STORAGE_KEYS.DEVICE_FINGERPRINTS, JSON.stringify(fingerprints));
};

const getKnownIPs = () => {
  const ips = localStorage.getItem('sp_known_ips');
  return ips ? JSON.parse(ips) : {};
};

const saveKnownIPs = (ips) => {
  localStorage.setItem('sp_known_ips', JSON.stringify(ips));
};

// Generate device fingerprint from browser info
export const getDeviceFingerprint = () => {
  const nav = window.navigator;
  const screen = window.screen;
  const fingerprint = [
    nav.userAgent,
    screen.height,
    screen.width,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    nav.language,
    nav.platform,
    !!window.sessionStorage,
    !!window.localStorage,
  ].join('|');
  return btoa(fingerprint).slice(0, 32);
};

const getCurrentIP = () => {
  // Simulate IP with some randomness for demo purposes
  const stored = sessionStorage.getItem('sp_simulated_ip');
  if (stored) return stored;
  const randomIP = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  sessionStorage.setItem('sp_simulated_ip', randomIP);
  return randomIP;
};

const simulateGeoLocation = (ip) => {
  // Simple hash-based geo simulation
  const hash = ip.split('.').reduce((a, b) => a + parseInt(b), 0);
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Jaipur', 'Lucknow', 'Kanpur'];
  const countries = ['IN', 'IN', 'IN', 'IN', 'IN', 'US', 'GB', 'SG', 'AE', 'DE'];
  return {
    city: cities[hash % cities.length],
    country: countries[hash % countries.length],
    timezone: hash % 2 === 0 ? 'Asia/Kolkata' : 'UTC',
  };
};

const checkIPAnomaly = (email, currentIP) => {
  const knownIPs = getKnownIPs();
  const userIPs = knownIPs[email] || [];
  const isNewIP = !userIPs.includes(currentIP);
  const geo = simulateGeoLocation(currentIP);
  return { isNewIP, userIPs, geo };
};

// Calculate fraud score for a transaction (0-100)
export const calculateTransactionRiskScore = (payment, userId) => {
  let score = 0;
  let flags = [];

  const payments = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
  const userPayments = payments.filter(p => p.userId === userId);
  const userAlerts = getFraudAlerts().filter(a => a.userId === userId);
  const deviceId = getDeviceFingerprint();
  const fingerprints = getDeviceFingerprints();
  const userDevices = fingerprints[userId] || [];
  const currentIP = getCurrentIP();
  const { isNewIP, geo } = checkIPAnomaly(userId, currentIP);

  // Amount-based risk
  if (payment.amount > 100000) {
    score += 30;
    flags.push('Very high transaction amount');
  } else if (payment.amount > 50000) {
    score += 20;
    flags.push('High transaction amount');
  } else if (payment.amount > 10000) {
    score += 10;
    flags.push('Elevated transaction amount');
  }

  // Round number amounts are suspicious
  if (payment.amount % 1000 === 0 && payment.amount >= 1000) {
    score += 5;
    flags.push('Round number amount');
  }

  // Velocity check - many payments in short time
  const recentPayments = userPayments.filter(p => {
    const diff = Date.now() - new Date(p.createdAt).getTime();
    return diff < 60 * 60 * 1000; // 1 hour
  });
  if (recentPayments.length >= 5) {
    score += 25;
    flags.push('Unusual payment velocity (5+ in 1 hour)');
  } else if (recentPayments.length >= 3) {
    score += 15;
    flags.push('High payment velocity (3+ in 1 hour)');
  }

  // Time-based risk (transactions between 11 PM - 5 AM)
  const hour = new Date().getHours();
  if (hour >= 23 || hour <= 5) {
    score += 10;
    flags.push('Transaction during unusual hours');
  }

  // Method-based risk
  if (payment.method === 'UPI' && payment.amount > 50000) {
    score += 10;
    flags.push('High amount via UPI');
  }

  // History of failed/refunded payments
  const failedCount = userPayments.filter(p => p.status === 'Failed').length;
  if (failedCount >= 3) {
    score += 10;
    flags.push('History of failed payments');
  }

  const refundedCount = userPayments.filter(p => p.status === 'Refunded').length;
  if (refundedCount >= 2) {
    score += 8;
    flags.push('History of refunds');
  }

  // Previous fraud alerts
  if (userAlerts.length > 0) {
    score += Math.min(userAlerts.length * 5, 20);
    flags.push('Previous fraud alerts on account');
  }

  // Device anomaly
  if (userDevices.length > 0 && !userDevices.includes(deviceId)) {
    score += 15;
    flags.push('Transaction from new/unrecognized device');
  }

  // IP anomaly
  if (isNewIP) {
    score += 10;
    flags.push(`Transaction from new IP (${geo.city}, ${geo.country})`);
  }

  // Weekend/holiday risk (small bonus)
  const day = new Date().getDay();
  if (day === 0 || day === 6) {
    score += 3;
    flags.push('Weekend transaction');
  }

  return { score: Math.min(score, 100), flags, deviceId, ip: currentIP, geo };
};

// Calculate login risk score
export const calculateLoginRiskScore = (email, success, deviceId) => {
  let score = 0;
  let flags = [];

  const fingerprints = getDeviceFingerprints();
  const userDevices = fingerprints[email] || [];
  const attempts = getLoginAttempts();
  const currentIP = getCurrentIP();
  const { isNewIP, geo } = checkIPAnomaly(email, currentIP);
  const recentFailedAttempts = attempts.filter(a => {
    return a.email === email && !a.success && (Date.now() - new Date(a.timestamp).getTime()) < 15 * 60 * 1000;
  });

  // Failed attempts
  if (recentFailedAttempts.length >= 5) {
    score += 40;
    flags.push('Multiple failed login attempts');
  } else if (recentFailedAttempts.length >= 3) {
    score += 25;
    flags.push('Several failed login attempts');
  }

  // New device
  if (success && !userDevices.includes(deviceId)) {
    score += 20;
    flags.push('Login from new device');
  }

  // New IP / Location
  if (success && isNewIP) {
    score += 15;
    flags.push(`Login from new location (${geo.city}, ${geo.country})`);
  }

  // Unusual time
  const hour = new Date().getHours();
  if (hour >= 23 || hour <= 5) {
    score += 10;
    flags.push('Login during unusual hours');
  }

  // Rapid successive attempts from same IP
  const sameIPAttempts = recentFailedAttempts.filter(a => a.ip === currentIP).length;
  if (sameIPAttempts >= 3) {
    score += 10;
    flags.push('Repeated failed attempts from same IP');
  }

  return { score: Math.min(score, 100), flags, ip: currentIP, geo };
};

export const recordLoginAttempt = (email, success, deviceId) => {
  const attempts = getLoginAttempts();
  const currentIP = getCurrentIP();
  attempts.push({
    id: uuidv4(),
    email,
    success,
    deviceId,
    ip: currentIP,
    geo: simulateGeoLocation(currentIP),
    timestamp: new Date().toISOString(),
  });
  saveLoginAttempts(attempts);

  // Update known devices and IPs on successful login
  if (success) {
    const fingerprints = getDeviceFingerprints();
    if (!fingerprints[email]) fingerprints[email] = [];
    if (!fingerprints[email].includes(deviceId)) {
      fingerprints[email].push(deviceId);
      saveDeviceFingerprints(fingerprints);
    }

    const knownIPs = getKnownIPs();
    if (!knownIPs[email]) knownIPs[email] = [];
    if (!knownIPs[email].includes(currentIP)) {
      knownIPs[email].push(currentIP);
      saveKnownIPs(knownIPs);
    }
  }

  const risk = calculateLoginRiskScore(email, success, deviceId);
  if (risk.score >= 30) {
    createFraudAlert({
      userId: email,
      type: 'SUSPICIOUS_LOGIN',
      severity: risk.score >= 60 ? 'HIGH' : risk.score >= 40 ? 'MEDIUM' : 'LOW',
      title: `Suspicious login attempt for ${email}`,
      description: risk.flags.join(', '),
      score: risk.score,
      metadata: { email, success, deviceId, ip: currentIP, geo: risk.geo },
    });
  }

  return risk;
};

export const analyzeTransaction = (payment, userId) => {
  const risk = calculateTransactionRiskScore(payment, userId);

  if (risk.score >= 50) {
    createFraudAlert({
      userId,
      type: 'HIGH_RISK_TRANSACTION',
      severity: risk.score >= 75 ? 'HIGH' : 'MEDIUM',
      title: `High-risk transaction: ${payment.currency} ${payment.amount}`,
      description: risk.flags.join(', '),
      score: risk.score,
      metadata: { paymentId: payment.id, amount: payment.amount, method: payment.method, ip: risk.ip, geo: risk.geo, deviceId: risk.deviceId },
    });
  }

  return risk;
};

export const createFraudAlert = (alertData) => {
  const alerts = getFraudAlerts();
  const alert = {
    id: uuidv4(),
    ...alertData,
    timestamp: new Date().toISOString(),
    status: 'ACTIVE',
    reviewedBy: null,
    reviewedAt: null,
  };
  alerts.push(alert);
  saveFraudAlerts(alerts);
  return alert;
};

export const getAllFraudAlerts = () => {
  return getFraudAlerts().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

export const getUserFraudAlerts = (userId) => {
  return getFraudAlerts()
    .filter(a => a.userId === userId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

export const resolveFraudAlert = (alertId, adminId) => {
  const alerts = getFraudAlerts();
  const alert = alerts.find(a => a.id === alertId);
  if (alert) {
    alert.status = 'RESOLVED';
    alert.reviewedBy = adminId;
    alert.reviewedAt = new Date().toISOString();
    saveFraudAlerts(alerts);
  }
  return alert;
};

export const dismissFraudAlert = (alertId) => {
  const alerts = getFraudAlerts();
  const alert = alerts.find(a => a.id === alertId);
  if (alert) {
    alert.status = 'DISMISSED';
    saveFraudAlerts(alerts);
  }
  return alert;
};

export const getFraudStats = () => {
  const alerts = getFraudAlerts();
  const attempts = getLoginAttempts();
  const payments = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');

  return {
    totalAlerts: alerts.length,
    activeAlerts: alerts.filter(a => a.status === 'ACTIVE').length,
    highRiskAlerts: alerts.filter(a => a.severity === 'HIGH' && a.status === 'ACTIVE').length,
    mediumRiskAlerts: alerts.filter(a => a.severity === 'MEDIUM' && a.status === 'ACTIVE').length,
    resolvedAlerts: alerts.filter(a => a.status === 'RESOLVED').length,
    totalFailedLogins: attempts.filter(a => !a.success).length,
    totalSuspiciousLogins: attempts.filter(a => {
      const risk = calculateLoginRiskScore(a.email, a.success, a.deviceId);
      return risk.score >= 30;
    }).length,
    avgTransactionRisk: payments.length > 0
      ? payments.reduce((sum, p) => {
          const risk = calculateTransactionRiskScore(p, p.userId);
          return sum + risk.score;
        }, 0) / payments.length
      : 0,
    flaggedTransactions: payments.filter(p => {
      const risk = calculateTransactionRiskScore(p, p.userId);
      return risk.score >= 50;
    }).length,
  };
};

export const getRecentLoginAttempts = (limit = 50) => {
  return getLoginAttempts()
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);
};

export const getUserRiskProfile = (userId) => {
  const profiles = getRiskProfiles();
  if (!profiles[userId]) {
    profiles[userId] = {
      userId,
      trustScore: 100,
      totalTransactions: 0,
      totalAlerts: 0,
      firstSeen: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
    };
    saveRiskProfiles(profiles);
  }
  return profiles[userId];
};

export const updateUserRiskProfile = (userId, updates) => {
  const profiles = getRiskProfiles();
  profiles[userId] = { ...profiles[userId], ...updates, lastActivity: new Date().toISOString() };
  saveRiskProfiles(profiles);
};


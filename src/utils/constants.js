// User Roles
export const ROLES = {
  ADMIN: 'admin',
  CUSTOMER: 'customer',
  MERCHANT: 'merchant',
};

// Payment Methods
export const PAYMENT_METHODS = {
  CREDIT_CARD: 'Credit Card',
  DEBIT_CARD: 'Debit Card',
  UPI: 'UPI',
  NET_BANKING: 'Net Banking',
  WALLET: 'Wallet',
};

// Payment Statuses
export const PAYMENT_STATUS = {
  SUCCESS: 'Success',
  PENDING: 'Pending',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
};

// Transaction Types
export const TRANSACTION_TYPES = {
  PAYMENT: 'Payment',
  REFUND: 'Refund',
};

// Activity Actions
export const ACTIVITY_ACTIONS = {
  LOGIN: 'Login',
  LOGOUT: 'Logout',
  REGISTER: 'Register',
  MERCHANT_ONBOARDING_SUBMITTED: 'Merchant Onboarding Submitted',
  MERCHANT_APPROVED: 'Merchant Approved',
  MERCHANT_REJECTED: 'Merchant Rejected',
  SETTLEMENT_REQUESTED: 'Settlement Requested',
  PAYMENT_CREATED: 'Payment Created',
  PAYMENT_PROCESSED: 'Payment Processed',
  REFUND_INITIATED: 'Refund Initiated',
  INVOICE_GENERATED: 'Invoice Generated',
  PROFILE_UPDATED: 'Profile Updated',
  TWO_FACTOR_ENABLED: '2FA Enabled',
  TWO_FACTOR_DISABLED: '2FA Disabled',
};

// Merchant Status
export const MERCHANT_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended'
};


// App Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  ANALYTICS: '/analytics',
  PAYMENTS: '/payments',
  TRANSACTIONS: '/transactions',
  INVOICES: '/invoices',
  PROFILE: '/profile',
  DISPUTES: '/disputes',
  ADMIN: '/admin',
  FRAUD_DASHBOARD: '/fraud',
};


// Analytics Periods
export const ANALYTICS_PERIODS = {
  DAY: 'day',
  WEEK: 'week',
  MONTH: 'month',
};

// Storage Keys
export const STORAGE_KEYS = {
  USERS: 'sp_users',
  CURRENT_USER: 'sp_current_user',
  CUSTOMER_PROFILES: 'sp_customer_profiles',
  DISPUTES: 'sp_disputes',
  GLOBAL_NOTIFICATIONS: 'sp_global_notifications',
  PAYMENTS: 'sp_payments',
  TRANSACTIONS: 'sp_transactions',
  INVOICES: 'sp_invoices',
  ACTIVITY_LOGS: 'sp_activity_logs',
  SESSION: 'sp_session',
  FRAUD_ALERTS: 'sp_fraud_alerts',
  LOGIN_ATTEMPTS: 'sp_login_attempts',
  RISK_PROFILES: 'sp_risk_profiles',
  DEVICE_FINGERPRINTS: 'sp_device_fingerprints',
};

// Dispute Status
export const DISPUTE_STATUS = {
  OPEN: 'OPEN',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  IN_PROGRESS: 'IN_PROGRESS'
};

// Notification Types
export const NOTIFICATION_TYPES = {
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  REFUND_PROCESSED: 'REFUND_PROCESSED',
  DISPUTE_UPDATE: 'DISPUTE_UPDATE',
  FRAUD_ALERT: 'FRAUD_ALERT',
  INVOICE_READY: 'INVOICE_READY',
  PROFILE_UPDATE: 'PROFILE_UPDATE',
};



import { v4 as uuidv4 } from 'uuid';
import { STORAGE_KEYS } from '../utils/constants';

const getDisputes = () => {
  const disputes = localStorage.getItem(STORAGE_KEYS.DISPUTES);
  return disputes ? JSON.parse(disputes) : [];
};

const saveDisputes = (disputes) => {
  localStorage.setItem(STORAGE_KEYS.DISPUTES, JSON.stringify(disputes));
};

export const createDispute = (userId, disputeData) => {
  const dispute = {
    id: uuidv4(),
    userId,
    paymentId: disputeData.paymentId,
    type: disputeData.type, // 'refund' | 'complaint'
    status: 'OPEN',
    message: disputeData.message,
    amount: disputeData.amount || 0,
    adminResponse: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const disputes = getDisputes();
  disputes.unshift(dispute);
  saveDisputes(disputes);

  return dispute;
};

export const getUserDisputes = (userId) => {
  const disputes = getDisputes();
  return disputes
    .filter(d => d.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const getAllDisputes = () => {
  const disputes = getDisputes();
  return disputes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const updateDisputeStatus = (disputeId, status, adminResponse = null) => {
  const disputes = getDisputes();
  const disputeIndex = disputes.findIndex(d => d.id === disputeId);
  if (disputeIndex === -1) throw new Error('Dispute not found');

  disputes[disputeIndex].status = status;
  disputes[disputeIndex].adminResponse = adminResponse;
  disputes[disputeIndex].updatedAt = new Date().toISOString();
  saveDisputes(disputes);

  return disputes[disputeIndex];
};

export const DISPUTE_STATUS = {
  OPEN: 'OPEN',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  IN_PROGRESS: 'IN_PROGRESS'
};


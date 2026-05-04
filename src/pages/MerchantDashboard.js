import React, { useState } from 'react';
import {
  LineChart as RechartsLineChart,
  BarChart as RechartsBarChart,
  PieChart as RechartsPieChart,
  Line,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

import { useMerchant } from '../contexts/MerchantContext';
import { usePayment } from '../contexts/PaymentContext';
import { ROLES } from '../utils/constants';

const MerchantDashboard = () => {
  const { profile, commission, settlement, payments, transactions, loading, requestSettlementPayout } = useMerchant();
  const { stats } = usePayment();
  
  const [period, setPeriod] = useState('month');

  if (loading) return <div className="loading">Loading merchant data...</div>;
  if (!profile || profile.merchantStatus !== 'verified') {
    return <div className="page">
      <h1>Merchant Dashboard</h1>
      <p>Your merchant account is {profile?.merchantStatus || 'pending'}. Complete onboarding to access dashboard.</p>
    </div>;
  }

  const handleRequestSettlement = async () => {
    try {
      await requestSettlementPayout();
      alert('Settlement requested successfully!');
    } catch (error) {
      alert(error.message);
    }
  };

  const recentTransactions = transactions.slice(0, 5);
  const paymentMethods = payments.reduce((acc, p) => {
    acc[p.method] = (acc[p.method] || 0) + 1;
    return acc;
  }, {});

  const chartData = [
    { name: 'Mon', volume: 400, commission: 24 },
    { name: 'Tue', volume: 300, commission: 18 },
    { name: 'Wed', volume: 500, commission: 30 },
    { name: 'Thu', volume: 450, commission: 27 },
    { name: 'Fri', volume: 600, commission: 36 },
    { name: 'Sat', volume: 350, commission: 21 },
  ];

  return (
    <div className="page merchant-dashboard">
      <div className="page-header">
        <h1>Merchant Dashboard</h1>
        <p>Welcome {profile.businessName}!</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <h3>₹{commission.totalVolume?.toLocaleString()}</h3>
          <p>Total Volume</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <h3>₹{commission.commission?.toLocaleString()}</h3>
          <p>Commission Earned ({profile.commissionRate}%)</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💳</div>
          <h3>₹{commission.netPayout?.toLocaleString()}</h3>
          <p>Net Payout</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <h3>{transactions.length}</h3>
          <p>Total Transactions</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔄</div>
          <h3>₹{profile.settlementThreshold?.toLocaleString()}</h3>
          <p>Settlement Threshold</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📤</div>
          <button 
            className="btn btn-success"
            onClick={handleRequestSettlement}
            disabled={commission.netPayout < profile.settlementThreshold}
          >
            {commission.netPayout >= profile.settlementThreshold ? 'Request Settlement' : 'Threshold Not Met'}
          </button>
        </div>
      </div>

      <div className="dashboard-sections">
        {/* Charts */}
        <div className="section-card chart-grid">
          <div className="chart-card">
            <h3>Volume Trend</h3>
            <RechartsLineChart width={400} height={250} data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="volume" stroke="#8884d8" />
            </RechartsLineChart>
          </div>
          <div className="chart-card">
            <h3>Payment Methods</h3>
            <RechartsBarChart width={400} height={250} data={Object.entries(paymentMethods).map(([name, value], index) => ({ name, value, fill: ['#8884d8', '#82ca9d', '#ffc658', '#ff7300'][index % 4] }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} height={60} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" />
            </RechartsBarChart>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="section-card">
          <h3>Recent Transactions</h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((t) => (
                  <tr key={t.id}>
                    <td>Cust{ t.userId.slice(-4)}</td>
                    <td>₹{t.amount.toFixed(2)}</td>
                    <td>{t.metadata.method}</td>
                    <td><span className={`status-badge status-${t.status.toLowerCase()}`}>{t.status}</span></td>
                    <td>{new Date(t.timestamp).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Settlement Report */}
        <div className="section-card">
          <h3>Settlement Report ({settlement?.period})</h3>
          <div className="stats-row">
            <div className="stat-item">
              <span className="stat-label">Period Volume</span>
              <span className="stat-value">₹{settlement?.totalVolume?.toLocaleString()}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Commission</span>
              <span className="stat-value warning">₹{settlement?.commission?.toLocaleString()}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Net Settlement</span>
              <span className="stat-value success">₹{settlement?.netPayout?.toLocaleString()}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Transactions</span>
              <span className="stat-value">{settlement?.transactions}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MerchantDashboard;


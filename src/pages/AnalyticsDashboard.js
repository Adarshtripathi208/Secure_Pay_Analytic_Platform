import React, { useCallback } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, XAxis, YAxis } from 'recharts';
import { useAnalytics, setPeriodFilter } from '../contexts/AnalyticsContext';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../utils/constants';

const AnalyticsDashboard = () => {
  const analytics = useAnalytics();
  const { setPeriodFilter } = analytics;
  const { 
    revenueData, 
    topMethods, 
    refundTrends, 
    successRatio, 
    customerMetrics, 
    merchantPerformance, 
    period, 
    loading,
    stats 
  } = analytics;
  const { user } = useAuth();

  const statusData = [
    { name: 'Success', value: stats?.success || 0, fill: '#00C49F' },
    { name: 'Failed', value: stats?.failed || 0, fill: '#FF8042' },
    { name: 'Refunded', value: stats?.refunded || 0, fill: '#FFBB28' },
    { name: 'Pending', value: stats?.pending || 0, fill: '#0088FE' },
  ];

  const handleWeekFilter = useCallback(() => setPeriodFilter('week'), [setPeriodFilter]);
  const handleMonthFilter = useCallback(() => setPeriodFilter('month'), [setPeriodFilter]);

  if (loading) return <div className="page"><div>Loading analytics...</div></div>;

  return (
    <div className="page analytics-page">
      <div className="page-header">
        <h1>Analytics Dashboard</h1>
        <p>Revenue, trends and performance metrics</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h2>₹{stats?.successAmount?.toLocaleString() || '0'}</h2>
            <p>Total Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-info">
            <h2>{successRatio.ratio}%</h2>
            <p>Success Rate</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h2>{topMethods[0]?.count || 0}</h2>
            <p>Peak Method Volume</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔄</div>
          <div className="stat-info">
            <h2>{stats?.refunded || 0}</h2>
            <p>Total Refunds</p>
          </div>
        </div>
      </div>

      <div className="analytics-filters">
        <button className={`btn ${period === 'week' ? 'btn-primary' : 'btn-secondary'}`} onClick={handleWeekFilter}>
          Week
        </button>
        <button className={`btn ${period === 'month' ? 'btn-primary' : 'btn-secondary'}`} onClick={handleMonthFilter}>
          Month
        </button>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Revenue Trend ({period})</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="amount" stroke="#00C49F" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Payment Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Top Payment Methods</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topMethods}>
              <XAxis dataKey="method" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#0088FE" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Refund Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={refundTrends}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="amount" stroke="#FF8042" fill="#FF8042" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {user?.role !== ROLES.ADMIN && (
        <div className="section-card">
          <h3>Customer Behavior</h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Total Spend</th>
                  <th>Transactions</th>
                  <th>Success Rate</th>
                </tr>
              </thead>
              <tbody>
                {customerMetrics.slice(0, 5).map(metric => (
                  <tr key={metric.userId}>
                    <td>{metric.userId.slice(0, 8)}</td>
                    <td>₹{metric.totalAmount.toLocaleString()}</td>
                    <td>{metric.transactionCount}</td>
                    <td>{metric.successRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {user?.role === 'merchant' && (
        <div className="section-card">
          <h3>Merchant Performance</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>₹{merchantPerformance.totalVolume?.toLocaleString()}</h3>
              <p>Total Volume</p>
            </div>
            <div className="stat-card">
              <h3>{merchantPerformance.successRate}%</h3>
              <p>Success Rate</p>
            </div>
            <div className="stat-card">
              <h3>₹{merchantPerformance.avgTransaction}</h3>
              <p>Avg Transaction</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;


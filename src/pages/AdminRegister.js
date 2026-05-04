import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES, ROLES } from '../utils/constants';
import OTPVerification from '../components/Auth/OTPVerification';

const AdminRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(null);
  const { register, verifyRegistrationOTP, resendVerificationOTP } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const result = await register({
        ...formData,
        role: ROLES.ADMIN
      });
      setPendingVerification({
        email: formData.email,
        otp: result.otp || '123456' // Demo OTP
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otp) => {
    await verifyRegistrationOTP(otp);
    navigate(ROUTES.ADMIN);
  };

  const handleResendOTP = async () => {
    try {
      const otp = await resendVerificationOTP();
      setPendingVerification(prev => ({ ...prev, otp }));
    } catch (err) {
      setError(err.message);
    }
  };

  if (pendingVerification) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <OTPVerification
            email={pendingVerification.email}
            onVerify={handleVerifyOTP}
            onResend={handleResendOTP}
            onCancel={() => setPendingVerification(null)}
          />
          <div className="demo-otp">
            <strong>Demo OTP:</strong> {pendingVerification.otp || '123456'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Admin Portal</h1>
          <p>Super Admin Registration with Email Verification</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Admin Name"
              required
              className="form-control"
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@company.com"
              required
              className="form-control"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Strong password (6+ chars)"
              required
              className="form-control"
            />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm password"
              required
              className="form-control"
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating Admin...' : 'Create Admin Account'}
          </button>
          <p className="auth-footer">
            <Link to="/login">Back to Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default AdminRegister;


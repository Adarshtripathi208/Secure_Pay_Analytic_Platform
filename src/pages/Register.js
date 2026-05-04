import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES, ROLES } from '../utils/constants';
import OTPVerification from '../components/Auth/OTPVerification';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ROLES.CUSTOMER,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, pendingVerification, verifyRegistrationOTP, resendVerificationOTP } = useAuth();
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
      await register(formData);
      alert(`OTP (demo): Check console for OTP`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otp) => {
    await verifyRegistrationOTP(otp);
    navigate(ROUTES.LOGIN);
  };

  const handleResendOTP = async () => {
    await resendVerificationOTP();
  };

  const handleCancel = () => {
    window.location.reload();
  };

  if (pendingVerification) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <OTPVerification
            email={pendingVerification.email}
            onVerify={handleVerifyOTP}
            onResend={handleResendOTP}
            onCancel={handleCancel}
          />
          <div className="demo-otp">
            <strong>Demo OTP:</strong> {pendingVerification.otp}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>SecurePay</h1>
          <p>Create your account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <h2>Register</h2>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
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
              placeholder="Enter your email"
              required
              className="form-control"
            />
          </div>
          <div className="form-group">
            <label>Account Type</label>
            <select name="role" value={formData.role} onChange={handleChange} className="form-control">
              <option value={ROLES.CUSTOMER}>Customer</option>
              <option value={ROLES.MERCHANT}>Merchant</option>
            </select>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Min 6 characters"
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
              placeholder="Confirm your password"
              required
              className="form-control"
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
          <p className="auth-footer">
            Already have an account? <Link to={ROUTES.LOGIN}>Sign In</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;

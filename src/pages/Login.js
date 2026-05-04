import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { recordLoginAttempt, getDeviceFingerprint } from '../services/fraudDetectionService';
import { ROUTES } from '../utils/constants';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requires2FA, setRequires2FA] = useState(false);
  const [demoCode, setDemoCode] = useState('');
  const { isLoggedIn, login, verifyTwoFactorAuth } = useAuth();
  const navigate = useNavigate();

  // Auto-redirect when auth state becomes logged in
  useEffect(() => {
    if (isLoggedIn) {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }, [isLoggedIn, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const deviceId = getDeviceFingerprint();
    try {
      const result = await login(formData.email, formData.password);
      // Record successful login for fraud detection
      recordLoginAttempt(formData.email, true, deviceId);
      if (result.requiresTwoFactor) {
        setRequires2FA(true);
        setDemoCode(result.code || '');
      }
      // Navigation is handled by useEffect watching isLoggedIn
    } catch (err) {
      // Record failed login for fraud detection
      recordLoginAttempt(formData.email, false, deviceId);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyTwoFactorAuth(twoFactorCode);
      // Navigation is handled by useEffect watching isLoggedIn
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>SecurePay</h1>
          <p>Secure Payment Management Platform</p>
        </div>
        
        {!requires2FA ? (
          <form onSubmit={handleSubmit}>
            <h2>Sign In</h2>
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
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="form-control"
              />
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <p className="auth-footer">
Don't have an account? <Link to={ROUTES.REGISTER}>Register</Link> | <Link to="/admin-register">Admin Register</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handle2FASubmit}>
            <h2>Two-Factor Authentication</h2>
            <p>Enter the 6-digit code sent to your device</p>
            {demoCode && (
              <div className="demo-otp">
                <strong>Demo 2FA Code:</strong> {demoCode}
              </div>
            )}
            <div className="form-group">
              <label>2FA Code</label>
              <input
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit code"
                maxLength={6}
                required
                className="form-control"
              />
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify'}
            </button>
            <button
              type="button"
              className="btn btn-link btn-block"
              onClick={() => { setRequires2FA(false); setDemoCode(''); setTwoFactorCode(''); }}
            >
              Back to Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;


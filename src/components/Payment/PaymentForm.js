import React, { useState } from 'react';
import { PAYMENT_METHODS } from '../../utils/constants';

const PaymentForm = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'INR',
    method: PAYMENT_METHODS.CREDIT_CARD,
    description: '',
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
    upiId: '',
    bankName: '',
    walletName: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if ([PAYMENT_METHODS.CREDIT_CARD, PAYMENT_METHODS.DEBIT_CARD].includes(formData.method)) {
      if (!formData.cardNumber || formData.cardNumber.length < 16) {
        newErrors.cardNumber = 'Valid card number required';
      }
      if (!formData.cardHolder) newErrors.cardHolder = 'Card holder name required';
      if (!formData.expiryDate) newErrors.expiryDate = 'Expiry date required';
      if (!formData.cvv || formData.cvv.length < 3) newErrors.cvv = 'CVV required';
    }

    if (formData.method === PAYMENT_METHODS.UPI && !formData.upiId) {
      newErrors.upiId = 'UPI ID required';
    }
    if (formData.method === PAYMENT_METHODS.NET_BANKING && !formData.bankName) {
      newErrors.bankName = 'Bank name required';
    }
    if (formData.method === PAYMENT_METHODS.WALLET && !formData.walletName) {
      newErrors.walletName = 'Wallet name required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const renderPaymentFields = () => {
    switch (formData.method) {
      case PAYMENT_METHODS.CREDIT_CARD:
      case PAYMENT_METHODS.DEBIT_CARD:
        return (
          <>
            <div className="form-group">
              <label>Card Number</label>
              <input
                type="text"
                name="cardNumber"
                value={formData.cardNumber}
                onChange={handleChange}
                placeholder="1234 5678 9012 3456"
                maxLength={16}
                className="form-control"
              />
              {errors.cardNumber && <span className="error-text">{errors.cardNumber}</span>}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Card Holder</label>
                <input
                  type="text"
                  name="cardHolder"
                  value={formData.cardHolder}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="form-control"
                />
                {errors.cardHolder && <span className="error-text">{errors.cardHolder}</span>}
              </div>
              <div className="form-group">
                <label>Expiry (MM/YY)</label>
                <input
                  type="text"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  placeholder="12/25"
                  maxLength={5}
                  className="form-control"
                />
                {errors.expiryDate && <span className="error-text">{errors.expiryDate}</span>}
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input
                  type="password"
                  name="cvv"
                  value={formData.cvv}
                  onChange={handleChange}
                  placeholder="123"
                  maxLength={4}
                  className="form-control"
                />
                {errors.cvv && <span className="error-text">{errors.cvv}</span>}
              </div>
            </div>
          </>
        );
      case PAYMENT_METHODS.UPI:
        return (
          <div className="form-group">
            <label>UPI ID</label>
            <input
              type="text"
              name="upiId"
              value={formData.upiId}
              onChange={handleChange}
              placeholder="name@upi"
              className="form-control"
            />
            {errors.upiId && <span className="error-text">{errors.upiId}</span>}
          </div>
        );
      case PAYMENT_METHODS.NET_BANKING:
        return (
          <div className="form-group">
            <label>Bank Name</label>
            <select name="bankName" value={formData.bankName} onChange={handleChange} className="form-control">
              <option value="">Select Bank</option>
              <option value="SBI">State Bank of India</option>
              <option value="HDFC">HDFC Bank</option>
              <option value="ICICI">ICICI Bank</option>
              <option value="Axis">Axis Bank</option>
              <option value="Kotak">Kotak Mahindra Bank</option>
            </select>
            {errors.bankName && <span className="error-text">{errors.bankName}</span>}
          </div>
        );
      case PAYMENT_METHODS.WALLET:
        return (
          <div className="form-group">
            <label>Wallet</label>
            <select name="walletName" value={formData.walletName} onChange={handleChange} className="form-control">
              <option value="">Select Wallet</option>
              <option value="Paytm">Paytm</option>
              <option value="PhonePe">PhonePe</option>
              <option value="Google Pay">Google Pay</option>
              <option value="Amazon Pay">Amazon Pay</option>
              <option value="Mobikwik">Mobikwik</option>
            </select>
            {errors.walletName && <span className="error-text">{errors.walletName}</span>}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="payment-form">
      <h3>New Payment</h3>
      <div className="form-row">
        <div className="form-group">
          <label>Amount *</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="form-control"
          />
          {errors.amount && <span className="error-text">{errors.amount}</span>}
        </div>
        <div className="form-group">
          <label>Currency</label>
          <select name="currency" value={formData.currency} onChange={handleChange} className="form-control">
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Payment Method *</label>
        <select name="method" value={formData.method} onChange={handleChange} className="form-control">
          {Object.entries(PAYMENT_METHODS).map(([key, value]) => (
            <option key={key} value={value}>{value}</option>
          ))}
        </select>
      </div>
      {renderPaymentFields()}
      <div className="form-group">
        <label>Description *</label>
        <input
          type="text"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Payment description"
          className="form-control"
        />
        {errors.description && <span className="error-text">{errors.description}</span>}
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Processing...' : 'Create Payment'}
      </button>
    </form>
  );
};

export default PaymentForm;

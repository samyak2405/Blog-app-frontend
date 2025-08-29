import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Signup.css';

function Signup() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    username: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpData, setOtpData] = useState({
    otp: '',
    email: ''
  });
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');

  const { register, generateOtp, verifyOtp, resendOtp } = useAuth();



  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Clear API error when user makes changes
    if (apiError) {
      setApiError('');
    }
    
    // Clear success message when user makes changes
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const handleOtpChange = (e) => {
    const { value } = e.target;
    // Only allow numbers and limit to 6 digits
    const numericValue = value.replace(/\D/g, '').slice(0, 6);
    setOtpData(prev => ({
      ...prev,
      otp: numericValue
    }));
    
    // Clear OTP error when user types
    if (otpError) {
      setOtpError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.termsAccepted) {
      newErrors.termsAccepted = 'You must accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setApiError('');
    setSuccessMessage('');

    try {
      const result = await register({
        username: formData.username,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        firstName: formData.firstName,
        lastName: formData.lastName,
        password: formData.password
      });

      if (result.success) {
        setSuccessMessage(result.data?.message || 'Registration successful! Please check your email for verification.');
        
        // Generate OTP after successful registration
        try {
          const otpResult = await generateOtp(formData.email);
          
          if (otpResult.success) {
            setOtpData(prev => ({ ...prev, email: formData.email }));
            setShowOtpModal(true);
          }
        } catch (otpError) {
          console.error('OTP generation failed:', otpError);
          // Don't show error to user as registration was successful
        }
        
        // Clear form data on successful registration
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: '',
          username: '',
          password: '',
          confirmPassword: '',
          termsAccepted: false
        });
      } else {
        setApiError(result.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setApiError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    
    if (!otpData.otp || otpData.otp.length !== 6) {
      setOtpError('Please enter a valid 6-digit OTP');
      return;
    }

    setOtpLoading(true);
    setOtpError('');

    try {
      const result = await verifyOtp(otpData.email, otpData.otp);

      if (result.success) {
        // Close modal and show success
        setShowOtpModal(false);
        setOtpData({ otp: '', email: '' });
        
        // Show success message
        alert('Email verified successfully! Your account is now active. You can now sign in.');
        
        // Optionally redirect to login page
        window.location.href = '/';
        
      } else {
        setOtpError(result.message || 'Failed to verify OTP. Please try again.');
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      setOtpError('Network error. Please check your connection and try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpLoading(true);
    setOtpError('');

    try {
      const result = await resendOtp(otpData.email);

      if (result.success) {
        alert('OTP resent successfully! Please check your email.');
      } else {
        setOtpError(result.message || 'Failed to resend OTP. Please try again.');
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      setOtpError('Network error. Please check your connection and try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const closeOtpModal = () => {
    setShowOtpModal(false);
    setOtpData({ otp: '', email: '' });
    setOtpError('');
  };

  return (
    <div className="signup-page">
      <div className="brand">
        <div className="brand-logo">SD</div>
        <h1 className="brand-title">SamyakDevBlogs</h1>
        <p className="brand-subtitle">Create your account to get started</p>
      </div>

      <form className="signup-card" onSubmit={handleSubmit}>
        {/* Show success message */}
        {successMessage && (
          <div className="success-message">
            {successMessage}
          </div>
        )}

        {/* Show API error message */}
        {apiError && (
          <div className="error-message api-error">
            {apiError}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              placeholder="Enter your first name"
              value={formData.firstName}
              onChange={handleChange}
              className={errors.firstName ? 'error' : ''}
              required
              disabled={isLoading}
            />
            {errors.firstName && <span className="error-message">{errors.firstName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              placeholder="Enter your last name"
              value={formData.lastName}
              onChange={handleChange}
              className={errors.lastName ? 'error' : ''}
              required
              disabled={isLoading}
            />
            {errors.lastName && <span className="error-message">{errors.lastName}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email address"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? 'error' : ''}
            required
            disabled={isLoading}
          />
          {errors.email && <span className="error-message">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="phoneNumber">Phone Number</label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            placeholder="Enter your phone number"
            value={formData.phoneNumber}
            onChange={handleChange}
            className={errors.phoneNumber ? 'error' : ''}
            required
            disabled={isLoading}
          />
          {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            placeholder="Choose a username"
            value={formData.username}
            onChange={handleChange}
            className={errors.username ? 'error' : ''}
            required
            disabled={isLoading}
          />
          {errors.username && <span className="error-message">{errors.username}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
              required
              disabled={isLoading}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={errors.confirmPassword ? 'error' : ''}
              required
              disabled={isLoading}
            />
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>
        </div>

        <div className="form-group checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="termsAccepted"
              checked={formData.termsAccepted}
              onChange={handleChange}
              className={errors.termsAccepted ? 'error' : ''}
              disabled={isLoading}
            />
            <span className="checkmark"></span>
            I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms and Conditions</a>
          </label>
          {errors.termsAccepted && <span className="error-message">{errors.termsAccepted}</span>}
        </div>

        <button 
          type="submit" 
          className="primary-button" 
          disabled={isLoading}
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>

        <div className="helper-links">
          <Link to="/" className="signin-link">Already have an account? Sign in</Link>
        </div>

        <div className="divider" role="separator" aria-label="or continue with social">
          <span>or</span>
        </div>

        <div className="oauth-buttons">
          <button type="button" className="oauth-button google" aria-label="Sign up with Google" disabled={isLoading}>
            <span className="oauth-icon" aria-hidden>
              {/* Google Icon */}
              <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.915 32.658 29.368 36 24 36c-6.627 0-12-5.373-12-12 0-6.627 5.373-12 12-12 3.059 0 5.842 1.154 7.957 3.043l5.657-5.657C33.756 6.01 29.102 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20c10.493 0 19-8.507 19-19 0-1.341-.138-2.651-.389-3.917z"/>
                <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.371 16.072 18.83 12 24 12c3.059 0 5.842 1.154 7.957 3.043l5.657-5.657C33.756 6.01 29.102 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                <path fill="#4CAF50" d="M24 44c5.297 0 10.108-2.027 13.73-5.321l-6.333-5.357C29.37 34.658 25.981 36 24 36c-5.345 0-9.868-3.417-11.492-8.163l-6.54 5.038C9.285 39.556 16.131 44 24 44z"/>
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-1.115 3.275-3.534 5.853-6.602 7.236l-.001-.001 6.333 5.357C33.907 41.081 39 36.727 41.557 30.557 42.624 28.011 43.222 25.086 43.222 22c0-1.341-.138-2.651-.39-3.917z"/>
              </svg>
            </span>
            <span>Sign up with Google</span>
          </button>
          <button type="button" className="oauth-button github" aria-label="Sign up with GitHub" disabled={isLoading}>
            <span className="oauth-icon" aria-hidden>
              {/* GitHub Icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .5a12 12 0 00-3.793 23.39c.6.111.82-.261.82-.58 0-.286-.011-1.04-.017-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.745.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.833 2.807 1.304 3.492.997.108-.775.419-1.304.762-1.604-2.665-.304-5.467-1.332-5.467-5.93 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.523.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 016.004 0c2.292-1.552 3.298-1.23 3.298-1.23.655 1.653.243 2.873.12 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.48 5.921.43.37.814 1.102.814 2.222 0 1.604-.015 2.896-.015 3.291 0 .322.216.697.825.579A12 12 0 0012 .5z"/>
              </svg>
            </span>
            <span>Sign up with GitHub</span>
          </button>
        </div>
      </form>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="modal-overlay" onClick={closeOtpModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Email Verification</h2>
              <button className="modal-close" onClick={closeOtpModal}>&times;</button>
            </div>
            
            <div className="modal-body">
              <p>We've sent a 6-digit verification code to:</p>
              <p className="email-display">{otpData.email}</p>
              <p>Please enter the code below to verify your email address.</p>
              
              <form onSubmit={handleOtpSubmit}>
                <div className="otp-input-group">
                  <label htmlFor="otp">Verification Code</label>
                  <input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otpData.otp}
                    onChange={handleOtpChange}
                    maxLength="6"
                    autoComplete="one-time-code"
                    disabled={otpLoading}
                  />
                  {otpError && <span className="error-message">{otpError}</span>}
                </div>
                
                <div className="modal-actions">
                  <button 
                    type="submit" 
                    className="primary-button" 
                    disabled={otpLoading || otpData.otp.length !== 6}
                  >
                    {otpLoading ? 'Verifying...' : 'Verify Email'}
                  </button>
                  
                  <button 
                    type="button" 
                    className="secondary-button" 
                    onClick={handleResendOtp}
                    disabled={otpLoading}
                  >
                    {otpLoading ? 'Sending...' : 'Resend Code'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      


      <footer className="auth-footer">© {new Date().getFullYear()} SamyakDevBlogs</footer>
    </div>
  );
}

export default Signup;

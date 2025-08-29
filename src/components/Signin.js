import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Signin.css';

function Signin() {
  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, isAuthenticated } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!formData.usernameOrEmail || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await login({
        usernameOrEmail: formData.usernameOrEmail,
        password: formData.password
      });

      if (result.success) {
        // Clear form
        setFormData({
          usernameOrEmail: '',
          password: ''
        });
      } else {
        setError(result.error || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // If authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth-page">
      <div className="brand">
        <div className="brand-logo">SD</div>
        <h1 className="brand-title">SamyakDevBlogs</h1>
        <p className="brand-subtitle">Welcome back. Please sign in to continue.</p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        {/* Show error message */}
        {error && (
          <div className="error-message api-error">
            {error}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="usernameOrEmail">Username or Email</label>
          <input
            id="usernameOrEmail"
            name="usernameOrEmail"
            type="text"
            placeholder="Enter your username or email"
            value={formData.usernameOrEmail}
            onChange={handleChange}
            autoComplete="username"
            required
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
            disabled={isLoading}
          />
        </div>

        <button 
          type="submit" 
          className="primary-button"
          disabled={isLoading}
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
        </button>

        <div className="helper-links">
          <Link to="/signup" className="signup-link">Create a new account</Link>
          <span aria-hidden>•</span>
          <a href="/reset-password" aria-label="Forgot or reset password link">Forgot/Reset password</a>
        </div>

        <div className="divider" role="separator" aria-label="or continue with social">
          <span>or</span>
        </div>

        <div className="oauth-buttons">
          <button type="button" className="oauth-button google" aria-label="Sign in with Google" disabled={isLoading}>
            <span className="oauth-icon" aria-hidden>
              {/* Google Icon */}
              <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.915 32.658 29.368 36 24 36c-6.627 0-12-5.373-12-12 0-6.627 5.373-12 12-12 3.059 0 5.842 1.154 7.957 3.043l5.657-5.657C33.756 6.01 29.102 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20c10.493 0 19-8.507 19-19 0-1.341-.138-2.651-.389-3.917z"/>
                <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.371 16.072 18.83 12 24 12c3.059 0 5.842 1.154 7.957 3.043l5.657-5.657C33.756 6.01 29.102 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                <path fill="#4CAF50" d="M24 44c5.297 0 10.108-2.027 13.73-5.321l-6.333-5.357C29.37 34.658 25.981 36 24 36c-5.345 0-9.868-3.417-11.492-8.163l-6.54 5.038C9.285 39.556 16.131 44 24 44z"/>
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-1.115 3.275-3.534 5.853-6.602 7.236l-.001-.001 6.333 5.357C33.907 41.081 39 36.727 41.557 30.557 42.624 28.011 43.222 25.086 43.222 22c0-1.341-.138-2.651-.39-3.917z"/>
              </svg>
            </span>
            <span>Sign in with Google</span>
          </button>
          <button type="button" className="oauth-button github" aria-label="Sign in with GitHub" disabled={isLoading}>
            <span className="oauth-icon" aria-hidden>
              {/* GitHub Icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .5a12 12 0 00-3.793 23.39c.6.111.82-.261.82-.58 0-.286-.011-1.04-.017-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.745.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.833 2.807 1.304 3.492.997.108-.775.419-1.304.762-1.604-2.665-.304-5.467-1.332-5.467-5.93 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.523.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 016.004 0c2.292-1.552 3.298-1.23 3.298-1.23.655 1.653.243 2.873.12 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.48 5.921.43.37.814 1.102.814 2.222 0 1.604-.015 2.896-.015 3.291 0 .322.216.697.825.579A12 12 0 0012 .5z"/>
              </svg>
            </span>
            <span>Sign in with GitHub</span>
          </button>
        </div>
      </form>

      <footer className="auth-footer">© {new Date().getFullYear()} SamyakDevBlogs</footer>
    </div>
  );
}

export default Signin;

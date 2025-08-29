import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './LogoutButton.css';

const LogoutButton = ({ 
  className = '', 
  variant = 'primary', 
  showConfirmation = true,
  onLogoutSuccess,
  onLogoutError,
  children = 'Sign Out'
}) => {
  const { logout, loading } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleLogoutClick = () => {
    if (showConfirmation) {
      setShowConfirmDialog(true);
    } else {
      performLogout();
    }
  };

  const performLogout = async () => {
    setIsLoggingOut(true);
    setShowConfirmDialog(false);

    try {
      const result = await logout();
      
      if (result.success) {
        console.log('Logout successful:', result.message);
        if (onLogoutSuccess) {
          onLogoutSuccess(result);
        } else {
          // Default behavior: redirect to home
          window.location.href = '/';
        }
      } else {
        console.warn('Logout completed with warning:', result.message);
        if (onLogoutError) {
          onLogoutError(result);
        } else {
          // Default behavior: redirect to home even with warning
          window.location.href = '/';
        }
      }
    } catch (error) {
      console.error('Logout error:', error);
      if (onLogoutError) {
        onLogoutError({ success: false, message: 'Logout failed' });
      } else {
        // Default behavior: redirect to home even with error
        window.location.href = '/';
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  const cancelLogout = () => {
    setShowConfirmDialog(false);
  };

  return (
    <>
      <button
        onClick={handleLogoutClick}
        disabled={loading || isLoggingOut}
        className={`logout-button ${variant} ${className}`}
      >
        {isLoggingOut ? (
          <>
            <span className="spinner"></span>
            Signing Out...
          </>
        ) : (
          children
        )}
      </button>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="logout-confirmation-overlay">
          <div className="logout-confirmation-dialog">
            <div className="dialog-header">
              <h3>Confirm Logout</h3>
            </div>
            <div className="dialog-content">
              <p>Are you sure you want to sign out?</p>
              <p className="dialog-subtitle">
                You will need to sign in again to access your account.
              </p>
            </div>
            <div className="dialog-actions">
              <button
                onClick={cancelLogout}
                className="cancel-button"
                disabled={isLoggingOut}
              >
                Cancel
              </button>
              <button
                onClick={performLogout}
                className="confirm-button"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LogoutButton;

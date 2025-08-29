import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  API_ENDPOINTS,
  STORAGE_KEYS,
  HTTP_HEADERS,
  TOKEN_CONFIG,
  APP_ROUTES,
  ERROR_MESSAGES,
  buildApiUrl
} from '../constants/config';

// Create Auth Context
const AuthContext = createContext();

// Auth Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage on app load
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedUser = localStorage.getItem(STORAGE_KEYS.LOCAL_STORAGE.USER_DATA);
        const accessToken = localStorage.getItem(STORAGE_KEYS.LOCAL_STORAGE.ACCESS_TOKEN);
        const refreshToken = localStorage.getItem(STORAGE_KEYS.LOCAL_STORAGE.REFRESH_TOKEN);
        
        if (storedUser && accessToken && refreshToken) {
          const userData = JSON.parse(storedUser);
          
          // Check if token is expired
          if (!isTokenExpired(accessToken)) {
            setUser(userData);
            setIsAuthenticated(true);
          } else {
            // Token expired, clear storage
            clearAuthData();
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        clearAuthData();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Check if JWT token is expired
  const isTokenExpired = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      // Consider token expired if it expires within buffer time
      return payload.exp < (currentTime + TOKEN_CONFIG.EXPIRY_BUFFER);
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  };

  // Clear all authentication data
  const clearAuthData = () => {
    localStorage.removeItem(STORAGE_KEYS.LOCAL_STORAGE.USER_DATA);
    localStorage.removeItem(STORAGE_KEYS.LOCAL_STORAGE.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.LOCAL_STORAGE.REFRESH_TOKEN);
    setUser(null);
    setIsAuthenticated(false);
  };

  // Login function
  const login = async (credentials) => {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.LOGIN), {
        method: 'POST',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const { accessToken, refreshToken } = data.data.tokenResponse;
        const userData = data.data.user;

        // Store tokens and user data
        localStorage.setItem(STORAGE_KEYS.LOCAL_STORAGE.ACCESS_TOKEN, accessToken);
        localStorage.setItem(STORAGE_KEYS.LOCAL_STORAGE.REFRESH_TOKEN, refreshToken);
        localStorage.setItem(STORAGE_KEYS.LOCAL_STORAGE.USER_DATA, JSON.stringify(userData));

        // Update state
        setUser(userData);
        setIsAuthenticated(true);

        return { success: true, data };
      } else {
        return { success: false, error: data.message || ERROR_MESSAGES.LOGIN_FAILED };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: ERROR_MESSAGES.NETWORK_ERROR };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call logout API to invalidate tokens on server
      const accessToken = getAccessToken();
      if (accessToken) {
        await fetch(buildApiUrl(API_ENDPOINTS.AUTH.LOGOUT), {
          method: 'POST',
          headers: {
            [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
            [HTTP_HEADERS.AUTHORIZATION]: `${HTTP_HEADERS.BEARER_PREFIX}${accessToken}`
          }
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with local logout even if API call fails
    } finally {
      // Always clear local data regardless of API response
      clearAuthData();
      window.location.href = APP_ROUTES.HOME;
    }
  };

  // Check if user has any of the required roles
  const hasAnyRole = (requiredRoles) => {
    if (!user || !user.roles) return false;
    return user.roles.some(role => requiredRoles.includes(role.name));
  };

  // Check if user has a specific role
  const hasRole = (roleName) => {
    if (!user || !user.roles) return false;
    return user.roles.some(role => role.name === roleName);
  };

  // Get user's roles
  const getUserRoles = () => {
    return user?.roles?.map(role => role.name) || [];
  };

  // Refresh token function
  const refreshToken = async () => {
    try {
      const storedRefreshToken = localStorage.getItem(STORAGE_KEYS.LOCAL_STORAGE.REFRESH_TOKEN);
      if (!storedRefreshToken) {
        throw new Error(ERROR_MESSAGES.NO_REFRESH_TOKEN);
      }

      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.REFRESH_TOKEN), {
        method: 'POST',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({
          refreshToken: storedRefreshToken
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const { accessToken, refreshToken: newRefreshToken } = data.data.tokenResponse;
        
        // Update stored tokens
        localStorage.setItem(STORAGE_KEYS.LOCAL_STORAGE.ACCESS_TOKEN, accessToken);
        localStorage.setItem(STORAGE_KEYS.LOCAL_STORAGE.REFRESH_TOKEN, newRefreshToken);

        return { success: true, accessToken: newRefreshToken };
      } else {
        throw new Error(data.message || ERROR_MESSAGES.TOKEN_REFRESH_FAILED);
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      clearAuthData();
      return { success: false, error: error.message };
    }
  };

  // Get access token
  const getAccessToken = () => {
    return localStorage.getItem(STORAGE_KEYS.LOCAL_STORAGE.ACCESS_TOKEN);
  };

  // Check if token is valid
  const isTokenValid = () => {
    const token = getAccessToken();
    return token && !isTokenExpired(token);
  };

  // Register function
  const register = async (userData) => {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.REGISTER), {
        method: 'POST',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.REGISTRATION_FAILED };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  };

  // Generate OTP function
  const generateOtp = async (email) => {
    try {
      const response = await fetch(`${buildApiUrl(API_ENDPOINTS.MFA.GENERATE_OTP)}?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data };
      } else {
        const errorMessage = data.message || data.error || ERROR_MESSAGES.OTP_GENERATION_FAILED;
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('OTP generation error:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network error. Please check your connection.');
      }
      throw error;
    }
  };

  // Verify OTP function
  const verifyOtp = async (email, otp) => {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.MFA.VERIFY_OTP), {
        method: 'POST',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({
          email: email,
          otp: otp
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data };
      } else {
        throw new Error(data.message || ERROR_MESSAGES.OTP_VERIFICATION_FAILED);
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      throw error;
    }
  };

  // Resend OTP function
  const resendOtp = async (email) => {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.MFA.RESEND_OTP), {
        method: 'POST',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({
          email: email
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data };
      } else {
        throw new Error(data.message || ERROR_MESSAGES.OTP_RESEND_FAILED);
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      throw error;
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    hasAnyRole,
    hasRole,
    getUserRoles,
    refreshToken,
    getAccessToken,
    isTokenValid,
    register,
    generateOtp,
    verifyOtp,
    resendOtp
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

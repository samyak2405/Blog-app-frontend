import { clearAuthCookies, validateCookieSecurity } from '../utils/cookieUtils';
import {
  API_CONFIG,
  API_ENDPOINTS,
  STORAGE_KEYS,
  HTTP_HEADERS,
  ERROR_MESSAGES,
  buildApiUrl
} from '../constants/config';

class AuthService {
  constructor() {
    this.accessToken = null; // Store in memory only
    this.userData = null;
    this.isInitialized = false;
  }

  // Initialize auth state from cookies (server-side)
  async initializeAuth() {
    if (this.isInitialized) return;
    
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.VALIDATE_SESSION), {
        method: 'GET',
        credentials: 'include', // Include HttpOnly cookies
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          this.accessToken = data.data.accessToken;
          this.userData = data.data.user;
          return true;
        }
      }
    } catch (error) {
      console.error(ERROR_MESSAGES.SESSION_VALIDATION_FAILED, error);
    }
    
    this.isInitialized = true;
    return false;
  }

  // Set auth data (access token in memory, refresh token in HttpOnly cookie)
  setAuthData(accessToken, userData) {
    this.accessToken = accessToken;
    this.userData = userData;
    
    // Store user data in sessionStorage (less sensitive than localStorage)
    if (userData) {
      sessionStorage.setItem(STORAGE_KEYS.SESSION_STORAGE.USER_DATA, JSON.stringify(userData));
    }
  }

  // Clear auth data
  clearAuthData() {
    this.accessToken = null;
    this.userData = null;
    sessionStorage.removeItem(STORAGE_KEYS.SESSION_STORAGE.USER_DATA);
    
    // Clear any client-side cookies as well
    clearAuthCookies();
    
    // Log security warnings if any
    const warnings = validateCookieSecurity();
    if (warnings.length > 0) {
      console.warn('Cookie security warnings:', warnings);
    }
  }

  // Get current access token
  getAccessToken() {
    return this.accessToken;
  }

  // Get current user data
  getUserData() {
    if (!this.userData) {
      const stored = sessionStorage.getItem(STORAGE_KEYS.SESSION_STORAGE.USER_DATA);
      this.userData = stored ? JSON.parse(stored) : null;
    }
    return this.userData;
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.accessToken && !!this.getUserData();
  }

  // Make authenticated API request with automatic token refresh
  async makeAuthenticatedRequest(url, options = {}) {
    const token = this.getAccessToken();
    
    if (!token) {
      throw new Error(ERROR_MESSAGES.NO_ACCESS_TOKEN);
    }

    const config = {
      ...options,
      credentials: 'include', // Include cookies for refresh token
      headers: {
        [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        [HTTP_HEADERS.AUTHORIZATION]: `${HTTP_HEADERS.BEARER_PREFIX}${token}`,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      // If token is expired, try to refresh it
      if (response.status === 401) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          // Retry the original request with new token
          config.headers.Authorization = `Bearer ${this.getAccessToken()}`;
          return await fetch(url, config);
        } else {
          // Refresh failed, redirect to login
          this.clearAuthData();
          window.location.href = '/';
          throw new Error(ERROR_MESSAGES.AUTHENTICATION_FAILED);
        }
      }
      
      return response;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Refresh access token using HttpOnly cookie
  async refreshAccessToken() {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.REFRESH_TOKEN), {
        method: 'POST',
        credentials: 'include', // Automatically sends refresh token cookie
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const { accessToken } = data.data;
        this.accessToken = accessToken; // Update memory token
        return true;
      } else {
        console.error(ERROR_MESSAGES.TOKEN_REFRESH_FAILED, data.message);
        return false;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  }

  // Login user
  async login(usernameOrEmail, password) {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.LOGIN), {
        method: 'POST',
        credentials: 'include', // Include cookies
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({
          usernameOrEmail,
          password
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const { accessToken } = data.data.tokenResponse;
        const userData = data.data.user;
        
        this.setAuthData(accessToken, userData);
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.LOGIN_FAILED };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Register user
  async register(userData) {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.REGISTER), {
        method: 'POST',
        credentials: 'include', // Include cookies
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.REGISTRATION_FAILED };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Logout user
  async logout() {
    try {
      // Call logout endpoint to invalidate tokens on server
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.LOGOUT), {
        method: 'POST',
        credentials: 'include', // Include refresh token cookie
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        console.log('Logout successful:', data.message);
        return { success: true, message: data.message, data: data.data };
      } else {
        console.warn('Logout response indicates failure:', data.message);
        return { success: false, message: data.message || ERROR_MESSAGES.LOGOUT_FAILED };
      }
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    } finally {
      // Clear local data regardless of server response
      this.clearAuthData();
    }
  }

  // Generate OTP
  async generateOtp(email) {
    try {
      const response = await fetch(`${buildApiUrl(API_ENDPOINTS.MFA.GENERATE_OTP)}?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.OTP_GENERATION_FAILED };
      }
    } catch (error) {
      console.error('OTP generation error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Verify OTP
  async verifyOtp(email, otp) {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.MFA.VERIFY_OTP), {
        method: 'POST',
        credentials: 'include',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({
          email,
          otp
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.OTP_VERIFICATION_FAILED };
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Resend OTP
  async resendOtp(email) {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.MFA.RESEND_OTP), {
        method: 'POST',
        credentials: 'include',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({
          email
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.OTP_RESEND_FAILED };
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Get user profile (authenticated request)
  async getUserProfile() {
    try {
      const response = await this.makeAuthenticatedRequest(buildApiUrl(API_ENDPOINTS.AUTH.PROFILE));
      const data = await response.json();

      if (response.ok && data.success) {
        // Update user data with latest profile
        this.userData = data.data;
        sessionStorage.setItem(STORAGE_KEYS.SESSION_STORAGE.USER_DATA, JSON.stringify(this.userData));
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.PROFILE_UPDATE_FAILED };
      }
    } catch (error) {
      console.error('Get profile error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await this.makeAuthenticatedRequest(buildApiUrl(API_ENDPOINTS.AUTH.PROFILE), {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Update local user data
        this.userData = { ...this.userData, ...data.data };
        sessionStorage.setItem(STORAGE_KEYS.SESSION_STORAGE.USER_DATA, JSON.stringify(this.userData));
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.PROFILE_UPDATE_FAILED };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await this.makeAuthenticatedRequest(buildApiUrl(API_ENDPOINTS.AUTH.CHANGE_PASSWORD), {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.PASSWORD_CHANGE_FAILED };
      }
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.FORGOT_PASSWORD), {
        method: 'POST',
        credentials: 'include',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.PASSWORD_RESET_FAILED };
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }

  // Reset password
  async resetPassword(token, newPassword) {
    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.RESET_PASSWORD), {
        method: 'POST',
        credentials: 'include',
        headers: {
          [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
        },
        body: JSON.stringify({
          token,
          newPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || ERROR_MESSAGES.PASSWORD_RESET_FAILED };
      }
    } catch (error) {
      console.error('Reset password error:', error);
      return { success: false, message: ERROR_MESSAGES.NETWORK_ERROR };
    }
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;

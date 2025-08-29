// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://localhost:7080',
  API_BASE_URL: 'http://localhost:7080/api',
  TIMEOUT: 30000, // 30 seconds
};

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication endpoints
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REGISTER: '/api/auth/register',
    REFRESH_TOKEN: '/api/auth/refresh-token',
    VALIDATE_SESSION: '/api/auth/validate-session',
    PROFILE: '/api/auth/profile',
    CHANGE_PASSWORD: '/api/auth/change-password',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
  },
  // Multi-Factor Authentication endpoints
  MFA: {
    GENERATE_OTP: '/api/mfa/generate-otp',
    VERIFY_OTP: '/api/mfa/verify-otp',
    RESEND_OTP: '/api/mfa/resend-otp',
  },
};

// Storage Keys
export const STORAGE_KEYS = {
  // Local Storage keys
  LOCAL_STORAGE: {
    USER_DATA: 'userData',
    ACCESS_TOKEN: 'accessToken',
    REFRESH_TOKEN: 'refreshToken',
    COOKIE_CONSENT: 'cookieConsent',
  },
  // Session Storage keys
  SESSION_STORAGE: {
    USER_DATA: 'userData',
  },
};

// HTTP Headers
export const HTTP_HEADERS = {
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  APPLICATION_JSON: 'application/json',
  BEARER_PREFIX: 'Bearer ',
};

// Token Configuration
export const TOKEN_CONFIG = {
  EXPIRY_BUFFER: 300, // 5 minutes buffer before considering token expired
  REFRESH_THRESHOLD: 600, // 10 minutes before expiry to refresh
};

// Application Routes
export const APP_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  AUTHENTICATION_FAILED: 'Authentication failed',
  TOKEN_REFRESH_FAILED: 'Token refresh failed',
  LOGIN_FAILED: 'Login failed',
  REGISTRATION_FAILED: 'Registration failed',
  LOGOUT_FAILED: 'Logout failed',
  OTP_GENERATION_FAILED: 'Failed to send OTP',
  OTP_VERIFICATION_FAILED: 'Failed to verify OTP',
  OTP_RESEND_FAILED: 'Failed to resend OTP',
  PROFILE_UPDATE_FAILED: 'Failed to update profile',
  PASSWORD_CHANGE_FAILED: 'Failed to change password',
  PASSWORD_RESET_FAILED: 'Failed to reset password',
  NO_ACCESS_TOKEN: 'No access token available',
  NO_REFRESH_TOKEN: 'No refresh token available',
  SESSION_VALIDATION_FAILED: 'Session validation failed',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  REGISTRATION_SUCCESS: 'Registration successful',
  OTP_SENT: 'OTP sent successfully',
  OTP_VERIFIED: 'OTP verified successfully',
  OTP_RESENT: 'OTP resent successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  PASSWORD_RESET_SENT: 'Password reset email sent',
  PASSWORD_RESET_SUCCESS: 'Password reset successful',
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
};

// Cookie Configuration
export const COOKIE_CONFIG = {
  SECURE: true,
  SAME_SITE: 'strict',
  HTTP_ONLY: true,
  MAX_AGE: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
};

// Development Configuration
export const DEV_CONFIG = {
  DEBUG_MODE: process.env.NODE_ENV === 'development',
  LOG_LEVEL: process.env.NODE_ENV === 'development' ? 'debug' : 'error',
  ENABLE_MOCK_DATA: process.env.NODE_ENV === 'development',
};

// Helper function to build full API URLs
export const buildApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to get storage key
export const getStorageKey = (storageType, key) => {
  return STORAGE_KEYS[storageType.toUpperCase()]?.[key.toUpperCase()] || key;
};

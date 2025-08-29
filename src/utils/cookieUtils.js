/**
 * Cookie utility functions for secure cookie management
 */

import { STORAGE_KEYS } from '../constants/config';

// Set a secure cookie
export const setSecureCookie = (name, value, options = {}) => {
  const {
    expires = 7, // days
    path = '/',
    secure = true,
    sameSite = 'Strict',
    httpOnly = false // Note: httpOnly can only be set by server
  } = options;

  const date = new Date();
  date.setTime(date.getTime() + (expires * 24 * 60 * 60 * 1000));

  let cookie = `${name}=${value}; expires=${date.toUTCString()}; path=${path}`;
  
  if (secure) {
    cookie += '; secure';
  }
  
  if (sameSite) {
    cookie += `; samesite=${sameSite}`;
  }

  document.cookie = cookie;
};

// Get a cookie value
export const getCookie = (name) => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  
  return null;
};

// Delete a cookie
export const deleteCookie = (name, path = '/') => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}`;
  
  // Also try to delete with secure and sameSite attributes
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}; secure; samesite=Strict`;
};

// Clear all authentication-related cookies
export const clearAuthCookies = () => {
  const authCookies = [
    'accessToken',
    'refreshToken',
    'authToken',
    'sessionToken',
    'csrfToken'
  ];

  authCookies.forEach(cookieName => {
    deleteCookie(cookieName);
  });
};

// Check if cookies are enabled
export const areCookiesEnabled = () => {
  try {
    setSecureCookie('test', 'test', { expires: 1 });
    const testValue = getCookie('test');
    deleteCookie('test');
    return testValue === 'test';
  } catch (e) {
    return false;
  }
};

// Get cookie consent status
export const getCookieConsent = () => {
  return localStorage.getItem(STORAGE_KEYS.LOCAL_STORAGE.COOKIE_CONSENT) === 'true';
};

// Set cookie consent
export const setCookieConsent = (consent) => {
  localStorage.setItem(STORAGE_KEYS.LOCAL_STORAGE.COOKIE_CONSENT, consent.toString());
};

// Validate cookie security settings
export const validateCookieSecurity = () => {
  const warnings = [];
  
  if (!window.location.protocol.includes('https') && window.location.hostname !== 'localhost') {
    warnings.push('HTTPS is required for secure cookies in production');
  }
  
  if (!areCookiesEnabled()) {
    warnings.push('Cookies are disabled in this browser');
  }
  
  return warnings;
};

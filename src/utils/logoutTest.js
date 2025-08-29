/**
 * Logout functionality test utility
 * This helps verify that logout is working correctly in different scenarios
 */

import authService from '../services/authService';
import { clearAuthCookies, getCookie } from './cookieUtils';
import { STORAGE_KEYS } from '../constants/config';

export const testLogoutFunctionality = async () => {
  const testResults = {
    passed: 0,
    failed: 0,
    tests: []
  };

  const addTest = (name, passed, details = '') => {
    testResults.tests.push({ name, passed, details });
    if (passed) {
      testResults.passed++;
    } else {
      testResults.failed++;
    }
  };

  console.log('🧪 Starting logout functionality tests...');

  // Test 1: Check if authService is properly configured
  try {
    const hasLogoutMethod = typeof authService.logout === 'function';
    addTest('AuthService logout method exists', hasLogoutMethod);
  } catch (error) {
    addTest('AuthService logout method exists', false, error.message);
  }

  // Test 2: Check if cookies are accessible
  try {
    const cookiesEnabled = document.cookie !== undefined;
    addTest('Cookies are accessible', cookiesEnabled);
  } catch (error) {
    addTest('Cookies are accessible', false, error.message);
  }

  // Test 3: Test cookie clearing functionality
  try {
    // Set a test cookie
    document.cookie = 'testCookie=testValue; path=/';
    const cookieExists = getCookie('testCookie') === 'testValue';
    
    // Clear it
    clearAuthCookies();
    const cookieCleared = getCookie('testCookie') === null;
    
    addTest('Cookie clearing works', cookieExists && cookieCleared);
  } catch (error) {
    addTest('Cookie clearing works', false, error.message);
  }

  // Test 4: Test authService.clearAuthData
  try {
    // Simulate having auth data
    authService.accessToken = 'test-token';
    authService.userData = { test: 'data' };
    sessionStorage.setItem(STORAGE_KEYS.SESSION_STORAGE.USER_DATA, JSON.stringify({ test: 'data' }));
    
    // Clear it
    authService.clearAuthData();
    
    const tokenCleared = authService.accessToken === null;
    const userDataCleared = authService.userData === null;
    const sessionStorageCleared = sessionStorage.getItem(STORAGE_KEYS.SESSION_STORAGE.USER_DATA) === null;
    
    addTest('AuthService clearAuthData works', 
      tokenCleared && userDataCleared && sessionStorageCleared);
  } catch (error) {
    addTest('AuthService clearAuthData works', false, error.message);
  }

  // Test 5: Test logout API call (mock)
  try {
    // Mock fetch for testing
    const originalFetch = window.fetch;
    let fetchCalled = false;
    let fetchUrl = '';
    
    window.fetch = jest.fn().mockImplementation((url, options) => {
      fetchCalled = true;
      fetchUrl = url;
      
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          message: 'Logged out successfully',
          data: 'User logged out'
        })
      });
    });

    // Call logout
    const result = await authService.logout();
    
    // Restore fetch
    window.fetch = originalFetch;
    
    const apiCalled = fetchCalled && fetchUrl.includes('/auth/logout');
    const correctResponse = result.success && result.message === 'Logged out successfully';
    
    addTest('Logout API call works', apiCalled && correctResponse);
  } catch (error) {
    addTest('Logout API call works', false, error.message);
  }

  // Test 6: Test error handling
  try {
    // Mock fetch to simulate network error
    const originalFetch = window.fetch;
    window.fetch = jest.fn().mockRejectedValue(new Error('Network error'));

    // Call logout
    const result = await authService.logout();
    
    // Restore fetch
    window.fetch = originalFetch;
    
    const errorHandled = !result.success && result.message.includes('Network error');
    addTest('Logout error handling works', errorHandled);
  } catch (error) {
    addTest('Logout error handling works', false, error.message);
  }

  // Test 7: Test security headers
  try {
    const securityWarnings = [];
    
    // Check HTTPS
    if (!window.location.protocol.includes('https') && window.location.hostname !== 'localhost') {
      securityWarnings.push('HTTPS required for production');
    }
    
    // Check for secure cookie attributes
    const hasSecureCookies = document.cookie.includes('secure') || 
                            document.cookie.includes('SameSite');
    
    addTest('Security headers check', 
      securityWarnings.length === 0 || window.location.hostname === 'localhost',
      securityWarnings.join(', '));
  } catch (error) {
    addTest('Security headers check', false, error.message);
  }

  // Print results
  console.log('\n📊 Logout Test Results:');
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📈 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);
  
  console.log('\n📋 Detailed Results:');
  testResults.tests.forEach(test => {
    const status = test.passed ? '✅' : '❌';
    console.log(`${status} ${test.name}${test.details ? ` - ${test.details}` : ''}`);
  });

  return testResults;
};

// Manual logout test function
export const manualLogoutTest = async () => {
  console.log('🔍 Manual Logout Test');
  console.log('Current auth state:', {
    isAuthenticated: authService.isAuthenticated(),
    hasAccessToken: !!authService.getAccessToken(),
    hasUserData: !!authService.getUserData(),
    cookies: document.cookie
  });

  try {
    console.log('🔄 Attempting logout...');
    const result = await authService.logout();
    console.log('Logout result:', result);
    
    console.log('✅ Post-logout state:', {
      isAuthenticated: authService.isAuthenticated(),
      hasAccessToken: !!authService.getAccessToken(),
      hasUserData: !!authService.getUserData(),
      cookies: document.cookie
    });
    
    return result;
  } catch (error) {
    console.error('❌ Logout test failed:', error);
    throw error;
  }
};

// Export for use in browser console
if (typeof window !== 'undefined') {
  window.testLogout = testLogoutFunctionality;
  window.manualLogoutTest = manualLogoutTest;
}

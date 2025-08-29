# Constants Configuration

This directory contains centralized constants and configuration values used throughout the authentication frontend application.

## File Structure

- `config.js` - Main configuration file containing all constants
- `README.md` - This documentation file

## Configuration Categories

### API Configuration (`API_CONFIG`)
- `BASE_URL` - Base URL for the API server
- `API_BASE_URL` - Full API base URL
- `TIMEOUT` - Request timeout in milliseconds

### API Endpoints (`API_ENDPOINTS`)
Organized by feature:
- **AUTH** - Authentication endpoints (login, logout, register, etc.)
- **MFA** - Multi-Factor Authentication endpoints (OTP generation, verification)

### Storage Keys (`STORAGE_KEYS`)
Organized by storage type:
- **LOCAL_STORAGE** - Keys for localStorage
- **SESSION_STORAGE** - Keys for sessionStorage

### HTTP Headers (`HTTP_HEADERS`)
Common HTTP header constants for consistency.

### Token Configuration (`TOKEN_CONFIG`)
- `EXPIRY_BUFFER` - Buffer time before considering token expired
- `REFRESH_THRESHOLD` - Time before expiry to refresh token

### Application Routes (`APP_ROUTES`)
Centralized route definitions for navigation.

### Error Messages (`ERROR_MESSAGES`)
Standardized error messages used throughout the application.

### Success Messages (`SUCCESS_MESSAGES`)
Standardized success messages for user feedback.

### HTTP Status Codes (`HTTP_STATUS`)
Common HTTP status codes for reference.

### Cookie Configuration (`COOKIE_CONFIG`)
Security settings for cookies.

### Development Configuration (`DEV_CONFIG`)
Environment-specific configuration.

## Usage Examples

### Importing Constants
```javascript
import {
  API_CONFIG,
  API_ENDPOINTS,
  STORAGE_KEYS,
  HTTP_HEADERS,
  ERROR_MESSAGES,
  buildApiUrl
} from '../constants/config';
```

### Using API Endpoints
```javascript
// Instead of hardcoding URLs
const response = await fetch('http://localhost:7080/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(credentials)
});

// Use centralized constants
const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH.LOGIN), {
  method: 'POST',
  headers: {
    [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON,
  },
  body: JSON.stringify(credentials)
});
```

### Using Storage Keys
```javascript
// Instead of hardcoding keys
localStorage.setItem('userData', JSON.stringify(userData));

// Use centralized constants
localStorage.setItem(STORAGE_KEYS.LOCAL_STORAGE.USER_DATA, JSON.stringify(userData));
```

### Using Error Messages
```javascript
// Instead of hardcoding messages
return { success: false, error: 'Login failed' };

// Use centralized constants
return { success: false, error: ERROR_MESSAGES.LOGIN_FAILED };
```

## Helper Functions

### `buildApiUrl(endpoint)`
Builds a complete API URL from an endpoint path.
```javascript
const fullUrl = buildApiUrl(API_ENDPOINTS.AUTH.LOGIN);
// Returns: "http://localhost:7080/api/auth/login"
```

### `getStorageKey(storageType, key)`
Gets a storage key from the constants.
```javascript
const key = getStorageKey('LOCAL_STORAGE', 'USER_DATA');
// Returns: "userData"
```

## Benefits

1. **Centralized Management** - All constants in one place
2. **Easy Maintenance** - Change values in one location
3. **Consistency** - Standardized naming and values
4. **Type Safety** - Prevents typos in string literals
5. **Environment Support** - Easy to switch between environments
6. **Documentation** - Self-documenting code with clear constants

## Environment Configuration

To support different environments (development, staging, production), you can modify the `API_CONFIG` values:

```javascript
// For production
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://api.production.com',
  API_BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://api.production.com/api',
  TIMEOUT: 30000,
};

// For development
export const API_CONFIG = {
  BASE_URL: 'http://localhost:7080',
  API_BASE_URL: 'http://localhost:7080/api',
  TIMEOUT: 30000,
};
```

## Best Practices

1. **Always use constants** instead of hardcoding values
2. **Group related constants** in logical categories
3. **Use descriptive names** for constants
4. **Keep constants immutable** - don't modify them at runtime
5. **Document any complex constants** with comments
6. **Use helper functions** for complex operations
7. **Test constants** to ensure they work correctly

## Migration Guide

When migrating existing code to use centralized constants:

1. **Identify hardcoded values** in your code
2. **Add missing constants** to the config file
3. **Replace hardcoded values** with constant references
4. **Update imports** to include the constants
5. **Test thoroughly** to ensure functionality is preserved
6. **Update documentation** to reflect the changes

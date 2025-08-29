# Microservice Authentication Frontend

A modern, secure React-based frontend application for microservice authentication systems. This project provides a comprehensive authentication UI with features like user registration, login, multi-factor authentication (MFA), and role-based access control.

## 🚀 Features

- **User Authentication**
  - User registration with email verification
  - Secure login with JWT tokens
  - Password reset functionality
  - Session management

- **Multi-Factor Authentication (MFA)**
  - Email-based OTP verification
  - OTP generation and verification
  - Resend OTP functionality

- **Security Features**
  - JWT token management
  - Secure cookie handling
  - Role-based access control
  - Protected routes

- **Modern UI/UX**
  - Responsive design
  - Modern gradient styling
  - Loading states and error handling
  - Accessibility features

- **Developer Experience**
  - Centralized configuration management
  - Comprehensive error handling
  - Debug logging
  - Type-safe constants

## 🛠️ Tech Stack

- **Frontend Framework**: React 18
- **Styling**: CSS3 with modern gradients and animations
- **State Management**: React Context API
- **Routing**: React Router
- **HTTP Client**: Fetch API
- **Build Tool**: Create React App
- **Package Manager**: npm

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.js     # Main dashboard component
│   ├── LogoutButton.js  # Logout functionality
│   ├── ProtectedRoute.js # Route protection
│   ├── Signin.js        # Login component
│   └── Signup.js        # Registration component
├── contexts/            # React contexts
│   └── AuthContext.js   # Authentication context
├── services/            # API services
│   └── authService.js   # Authentication service
├── utils/               # Utility functions
│   ├── cookieUtils.js   # Cookie management
│   └── logoutTest.js    # Logout testing utilities
├── constants/           # Configuration constants
│   ├── config.js        # Main configuration file
│   └── README.md        # Constants documentation
└── App.js              # Main application component
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Backend authentication service running on `http://localhost:7080`

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/microservice-auth-ui.git
   cd microservice-auth-ui
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Environment Configuration

Create a `.env` file in the root directory:

```env
REACT_APP_API_BASE_URL=http://localhost:7080
REACT_APP_ENVIRONMENT=development
```

## 🔧 Configuration

The application uses a centralized configuration system located in `src/constants/config.js`. This includes:

- **API Endpoints**: All backend API endpoints
- **Storage Keys**: Local and session storage keys
- **Error Messages**: Standardized error messages
- **HTTP Headers**: Common HTTP headers
- **Token Configuration**: JWT token settings

### API Configuration

```javascript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:7080',
  API_BASE_URL: 'http://localhost:7080/api',
  TIMEOUT: 30000,
};
```

### Environment Variables

For production deployment, set these environment variables:

```env
REACT_APP_API_BASE_URL=https://your-api-domain.com
REACT_APP_ENVIRONMENT=production
```

## 📖 Usage

### User Registration

1. Navigate to the signup page
2. Fill in the registration form
3. Submit the form
4. Verify your email with the OTP sent to your email
5. Account is activated and ready for login

### User Login

1. Navigate to the login page
2. Enter your credentials
3. Click "Sign In"
4. You'll be redirected to the dashboard upon successful authentication

### Multi-Factor Authentication

1. After registration, an OTP is automatically sent to your email
2. Enter the 6-digit code in the verification modal
3. Click "Verify Email" to complete the process
4. Use "Resend Code" if you don't receive the OTP

## 🔒 Security Features

### JWT Token Management

- Access tokens stored in memory for security
- Refresh tokens handled via HttpOnly cookies
- Automatic token refresh on expiry
- Secure token validation

### Cookie Security

- HttpOnly cookies for sensitive data
- Secure flag for HTTPS environments
- SameSite attribute for CSRF protection
- Automatic cookie validation

### Role-Based Access Control

- User role checking functionality
- Protected route components
- Role-based UI rendering
- Permission-based access control

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Test Coverage
```bash
npm run test:coverage
```

### Logout Testing
The application includes a comprehensive logout testing utility in `src/utils/logoutTest.js` that verifies:

- Cookie clearing functionality
- Local storage cleanup
- Session storage cleanup
- API logout calls
- Error handling

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Static Hosting

1. **Netlify**
   ```bash
   npm run build
   # Upload the build folder to Netlify
   ```

2. **Vercel**
   ```bash
   npm install -g vercel
   vercel
   ```

3. **GitHub Pages**
   ```bash
   npm run build
   # Follow GitHub Pages deployment guide
   ```

### Docker Deployment

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Add tests for new features
- Update documentation as needed
- Use the centralized constants for configuration
- Follow security best practices

## 📝 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh-token` - Token refresh
- `GET /api/auth/profile` - Get user profile

### MFA Endpoints

- `POST /api/mfa/generate-otp` - Generate OTP
- `POST /api/mfa/verify-otp` - Verify OTP
- `POST /api/mfa/resend-otp` - Resend OTP

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend allows requests from your frontend domain
   - Check API base URL configuration

2. **Authentication Failures**
   - Verify backend service is running
   - Check API endpoints in configuration
   - Ensure proper token handling

3. **OTP Not Received**
   - Check email configuration on backend
   - Verify email address format
   - Check spam folder

### Debug Mode

Enable debug logging by setting:
```javascript
localStorage.setItem('debug', 'true');
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Create React App for the build setup
- The open-source community for inspiration and tools

## 📞 Support

For support and questions:

- Create an issue in the GitHub repository
- Check the troubleshooting section
- Review the API documentation

---

**Note**: This frontend application requires a compatible backend authentication service running on the configured API endpoint.

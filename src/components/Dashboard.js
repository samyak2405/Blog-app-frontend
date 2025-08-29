import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

function Dashboard() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="brand-section">
            <div className="brand-logo">SD</div>
            <h1 className="brand-title">SamyakDevBlogs</h1>
          </div>
          
          <div className="user-section">
            <div className="user-info">
              <span className="user-name">{user?.firstName} {user?.lastName}</span>
              <span className="user-email">{user?.email}</span>
            </div>
            <button 
              onClick={handleLogout} 
              className="logout-button"
              disabled={isLoggingOut}
            >
              {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-container">
          <div className="welcome-section">
            <h2>Welcome back, {user?.firstName}! 👋</h2>
            <p>Here's what's happening with your account today.</p>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <div className="card-header">
                <h3>Account Information</h3>
              </div>
              <div className="card-content">
                <div className="info-item">
                  <span className="label">Username:</span>
                  <span className="value">{user?.username}</span>
                </div>
                <div className="info-item">
                  <span className="label">Email:</span>
                  <span className="value">{user?.email}</span>
                </div>
                <div className="info-item">
                  <span className="label">Phone:</span>
                  <span className="value">{user?.phoneNumber || 'Not provided'}</span>
                </div>
                <div className="info-item">
                  <span className="label">Role:</span>
                  <span className="value">{user?.roles?.[0]?.name || 'User'}</span>
                </div>
              </div>
            </div>

            <div className="dashboard-card">
              <div className="card-header">
                <h3>Account Status</h3>
              </div>
              <div className="card-content">
                <div className="status-item">
                  <span className="status-label">Account Enabled</span>
                  <span className={`status-badge ${user?.enabled ? 'success' : 'error'}`}>
                    {user?.enabled ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="status-item">
                  <span className="status-label">Account Locked</span>
                  <span className={`status-badge ${user?.accountNonLocked ? 'success' : 'error'}`}>
                    {user?.accountNonLocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <div className="status-item">
                  <span className="status-label">Account Expired</span>
                  <span className={`status-badge ${user?.accountNonExpired ? 'success' : 'error'}`}>
                    {user?.accountNonExpired ? 'Valid' : 'Expired'}
                  </span>
                </div>
                <div className="status-item">
                  <span className="status-label">Credentials Expired</span>
                  <span className={`status-badge ${user?.credentialsNonExpired ? 'success' : 'error'}`}>
                    {user?.credentialsNonExpired ? 'Valid' : 'Expired'}
                  </span>
                </div>
              </div>
            </div>

            <div className="dashboard-card">
              <div className="card-header">
                <h3>Account Details</h3>
              </div>
              <div className="card-content">
                <div className="info-item">
                  <span className="label">Provider:</span>
                  <span className="value">{user?.provider}</span>
                </div>
                <div className="info-item">
                  <span className="label">Member Since:</span>
                  <span className="value">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Last Updated:</span>
                  <span className="value">
                    {user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">User ID:</span>
                  <span className="value">{user?.id}</span>
                </div>
              </div>
            </div>

            <div className="dashboard-card">
              <div className="card-header">
                <h3>Quick Actions</h3>
              </div>
              <div className="card-content">
                <button className="action-button">
                  <span className="action-icon">📝</span>
                  Edit Profile
                </button>
                <button className="action-button">
                  <span className="action-icon">🔒</span>
                  Change Password
                </button>
                <button className="action-button">
                  <span className="action-icon">📧</span>
                  Update Email
                </button>
                <button className="action-button">
                  <span className="action-icon">⚙️</span>
                  Account Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;

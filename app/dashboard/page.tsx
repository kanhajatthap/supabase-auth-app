'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        router.push('/auth')
      } else {
        setUser(data.user)
      }
      setLoading(false)
    }

    getUser()
  }, [router])

  const logout = async () => {
    setLogoutLoading(true)
    await supabase.auth.signOut()
    router.push('/auth')
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loader"></div>
        <p>Loading your dashboard...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="dashboard-loading">
        <p>Redirecting...</p>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <Link href="/" className="sidebar-logo">
            <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" fill="none">
              <rect x="0" y="0" width="64" height="64" rx="12" fill="#0EA5A4"/>
              <circle cx="22" cy="24" r="10" fill="#60A5FA" />
              <path d="M34 18 L46 30 L34 42" stroke="#F472B6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="46" cy="46" r="6" fill="#F59E0B" />
            </svg>
            <span>Supabase Auth</span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <p className="nav-section-title">MENU</p>
            <Link href="/dashboard" className="nav-item active">
              <span className="nav-icon">📊</span>
              <span>Dashboard</span>
            </Link>
            <Link href="/profile" className="nav-item">
              <span className="nav-icon">👤</span>
              <span>Profile</span>
            </Link>
            <Link href="/settings" className="nav-item">
              <span className="nav-icon">⚙️</span>
              <span>Settings</span>
            </Link>
          </div>

          <div className="nav-section">
            <p className="nav-section-title">FEATURES</p>
            <a href="#data" className="nav-item">
              <span className="nav-icon">📁</span>
              <span>My Data</span>
            </a>
            <a href="#admin" className="nav-item">
              <span className="nav-icon">🔐</span>
              <span>Admin Panel</span>
            </a>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button onClick={logout} disabled={logoutLoading} className="btn-logout">
            {logoutLoading ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Top Bar */}
        <div className="dashboard-topbar">
          <div className="topbar-content">
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Welcome back! Here's your dashboard overview.</p>
          </div>
          <div className="topbar-user">
            <div className="user-info">
              <div className="user-avatar">
                {user.email?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="user-details">
                <p className="user-email">{user.email}</p>
                <p className="user-status">Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="dashboard-content">
          {/* Welcome Card */}
          <div className="dashboard-card welcome-card">
            <div className="card-header">
              <h2>Welcome, {user.email?.split('@')[0]}</h2>
            </div>
            <p className="card-text">You have successfully logged in to your account. Manage your profile, access your data, and configure your settings from this dashboard.</p>
            <div className="card-actions">
              <Link href="/profile" className="btn btn-primary">Edit Profile</Link>
              <button className="btn btn-ghost">View Guide</button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">🔐</div>
              <h3>Account Status</h3>
              <p className="stat-value">Secure</p>
              <p className="stat-description">Your account is protected</p>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✓</div>
              <h3>Verification</h3>
              <p className="stat-value">Pending</p>
              <p className="stat-description">Check your email</p>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <h3>Member Since</h3>
              <p className="stat-value">Today</p>
              <p className="stat-description">New member</p>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <h3>Activity</h3>
              <p className="stat-value">Active</p>
              <p className="stat-description">Just logged in</p>
            </div>
          </div>

          {/* Features Section */}
          <div className="features-section">
            <h2>Available Features</h2>
            <div className="features-list">
              <div className="feature-item">
                <div className="feature-icon">👤</div>
                <h3>Profile Management</h3>
                <p>Update your personal information and preferences</p>
                <Link href="/profile" className="feature-link">Go to Profile →</Link>
              </div>
              <div className="feature-item">
                <div className="feature-icon">⚙️</div>
                <h3>Settings</h3>
                <p>Configure your account security and privacy settings</p>
                <Link href="/settings" className="feature-link">Go to Settings →</Link>
              </div>
              <div className="feature-item">
                <div className="feature-icon">🔐</div>
                <h3>Change Password</h3>
                <p>Update your account password and security settings</p>
                <Link href="/change-password" className="feature-link">Change Password →</Link>
              </div>
              <div className="feature-item">
                <div className="feature-icon">👁️</div>
                <h3>Public Profile</h3>
                <p>View and manage your public profile visibility</p>
                <Link href="/profile" className="feature-link">View Profile →</Link>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="actions-grid">
              <a href="/" className="action-btn">
                <span>← Back to Home</span>
              </a>
              <button onClick={logout} disabled={logoutLoading} className="action-btn danger">
                <span>{logoutLoading ? 'Logging out...' : 'Logout'}</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [emailNotifications, setEmailNotifications] = useState({
    profile_updates: true,
    security_alerts: true,
    newsletter: false,
  })
  const [privacySettings, setPrivacySettings] = useState({
    profile_public: false,
    show_email: false,
    allow_messages: true,
  })
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        router.push('/auth')
      } else {
        setUser(data.user)
        
        // Load privacy settings from database
        const { data: profileData } = await supabase
          .from('profiles')
          .select('public_profile, show_email, allow_messages')
          .eq('user_id', data.user.id)
          .single()

        if (profileData) {
          setPrivacySettings({
            profile_public: profileData.public_profile || false,
            show_email: profileData.show_email || false,
            allow_messages: profileData.allow_messages || false,
          })
        }
      }
      setLoading(false)
    }

    getUser()
  }, [router])

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setPasswordData(prev => ({ ...prev, [name]: value }))
  }

  const handleUpdatePassword = async () => {
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      alert('Please fill in all password fields')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      alert('Password must be at least 6 characters')
      return
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      })

      if (error) {
        alert('Error updating password: ' + error.message)
      } else {
        alert('Password updated successfully!')
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        })
      }
    } catch (err) {
      console.error('Error:', err)
      alert('An error occurred')
    }
  }

  const handleEmailNotificationsChange = (setting: keyof typeof emailNotifications) => {
    setEmailNotifications(prev => ({
      ...prev,
      [setting]: !prev[setting],
    }))
    alert('Email notification preferences updated!')
  }

  const handlePrivacyChange = async (setting: keyof typeof privacySettings) => {
    const newSettings = {
      ...privacySettings,
      [setting]: !privacySettings[setting],
    };
    setPrivacySettings(newSettings);

    // Save to database
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(
          {
            user_id: user.id,
            public_profile: newSettings.profile_public,
            show_email: newSettings.show_email,
            allow_messages: newSettings.allow_messages,
          },
          { onConflict: 'user_id' }
        );

      if (error) {
        console.error('Error saving privacy settings:', error);
        alert('Error saving settings: ' + error.message);
        // Revert on error
        setPrivacySettings(prevSettings => ({
          ...prevSettings,
          [setting]: !newSettings[setting],
        }));
      } else {
        alert('Privacy settings updated successfully!');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('An error occurred');
      // Revert on error
      setPrivacySettings(prevSettings => ({
        ...prevSettings,
        [setting]: !newSettings[setting],
      }));
    }
  }

  const handleLogout = async () => {
    setLogoutLoading(true)
    await supabase.auth.signOut()
    router.push('/auth')
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      alert('Please type "DELETE" to confirm account deletion')
      return
    }

    setDeleteLoading(true)

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError || !session?.access_token) {
        alert('Your session has expired. Please sign in again.')
        setDeleteLoading(false)
        return
      }

      const res = await fetch('/api/account/delete', {
        method: 'POST',
        // Avoid sending (potentially huge) cookies/headers that can trigger HTTP 431
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ access_token: session.access_token }),
      })

      const contentType = res.headers.get('content-type') || ''
      const payload = contentType.includes('application/json')
        ? await res.json().catch(() => null)
        : await res.text().catch(() => '')

      if (!res.ok) {
        const msgFromJson =
          payload &&
          typeof payload === 'object' &&
          'error' in payload &&
          typeof (payload as any).error === 'string'
            ? (payload as any).error
            : null

        const msgFromText =
          typeof payload === 'string' && payload.trim()
            ? payload.trim().slice(0, 300)
            : null

        const msg = msgFromJson || msgFromText || `Unable to delete account (HTTP ${res.status}).`
        alert(msg)
        setDeleteLoading(false)
        return
      }

      // Sign out and redirect
      alert('Account deleted successfully. Redirecting to home page...')
      await supabase.auth.signOut()
      router.push('/')
    } catch (err) {
      console.error('Error:', err)
      alert('An error occurred while deleting account')
      setDeleteLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loader"></div>
        <p>Loading settings...</p>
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
    <div className="settings-container">
      {/* Sidebar */}
      <aside className="settings-sidebar">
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
            <Link href="/dashboard" className="nav-item">
              <span className="nav-icon">📊</span>
              <span>Dashboard</span>
            </Link>
            <Link href="/profile" className="nav-item">
              <span className="nav-icon">👤</span>
              <span>Profile</span>
            </Link>
            <Link href="/settings" className="nav-item active">
              <span className="nav-icon">⚙️</span>
              <span>Settings</span>
            </Link>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button 
            onClick={handleLogout} 
            disabled={logoutLoading} 
            className="btn-logout"
          >
            {logoutLoading ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="settings-main">
        {/* Header */}
        <div className="settings-header">
          <h1>Settings</h1>
          <p>Manage your account preferences and security</p>
        </div>

        {/* Content */}
        <div className="settings-content">
          {/* Account Settings */}
          <div className="settings-section">
            <div className="section-header">
              <h2>Account Settings</h2>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Email Address</h3>
                <p className="setting-description">Your account email</p>
              </div>
              <p className="setting-value">{user.email}</p>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Account Status</h3>
                <p className="setting-description">Current account status</p>
              </div>
              <span className="status-badge active">Active</span>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Email Verified</h3>
                <p className="setting-description">Email verification status</p>
              </div>
              {user.email_confirmed_at ? (
                <span className="status-badge active">Verified</span>
              ) : (
                <span className="status-badge pending">Not Verified</span>
              )}
            </div>
          </div>

          {/* Security Settings */}
          <div className="settings-section">
            <div className="section-header">
              <h2>Security Settings</h2>
            </div>

            <div className="password-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0 }}>Change Password</h3>
                <Link href="/change-password" className="btn-link">
                  Go to Change Password Page →
                </Link>
              </div>
              <div className="password-form">
                <div className="form-group">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    id="currentPassword"
                    type="password"
                    name="currentPassword"
                    placeholder="Enter current password"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    name="newPassword"
                    placeholder="Enter new password"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm new password"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                  />
                </div>

                <button onClick={handleUpdatePassword} className="btn btn-primary">
                  Update Password
                </button>
              </div>
            </div>

            <div className="security-item">
              <div className="security-info">
                <h4>Two-Factor Authentication</h4>
                <p>Add an extra layer of security to your account</p>
              </div>
              <button className="btn btn-ghost">Enable</button>
            </div>

            <div className="security-item">
              <div className="security-info">
                <h4>Active Sessions</h4>
                <p>Manage your active sessions and sign out from other devices</p>
              </div>
              <button className="btn btn-ghost">Manage</button>
            </div>
          </div>

          {/* Email Notifications */}
          <div className="settings-section">
            <div className="section-header">
              <h2>Email Notifications</h2>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <h4>Profile Updates</h4>
                <p>Get notified when your profile information is changed</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={emailNotifications.profile_updates}
                  onChange={() => handleEmailNotificationsChange('profile_updates')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <h4>Security Alerts</h4>
                <p>Receive alerts about suspicious account activity</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={emailNotifications.security_alerts}
                  onChange={() => handleEmailNotificationsChange('security_alerts')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <h4>Newsletter</h4>
                <p>Receive news and updates about new features</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={emailNotifications.newsletter}
                  onChange={() => handleEmailNotificationsChange('newsletter')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="settings-section">
            <div className="section-header">
              <h2>Privacy Settings</h2>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <h4>Public Profile</h4>
                <p>Allow other users to view your profile</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={privacySettings.profile_public}
                  onChange={() => handlePrivacyChange('profile_public')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <h4>Show Email Address</h4>
                <p>Display your email on your public profile</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={privacySettings.show_email}
                  onChange={() => handlePrivacyChange('show_email')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <h4>Allow Messages</h4>
                <p>Allow other users to send you messages</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={privacySettings.allow_messages}
                  onChange={() => handlePrivacyChange('allow_messages')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="settings-section danger-zone">
            <div className="section-header">
              <h2>Danger Zone</h2>
            </div>

            <div className="danger-item">
              <div className="danger-info">
                <h4>Delete Account</h4>
                <p>Permanently delete your account and all associated data. This action cannot be undone.</p>
              </div>
              <button 
                className="btn btn-danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Account
              </button>
            </div>
          </div>

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && (
            <div className="modal-overlay">
              <div className="modal-content danger-modal">
                <div className="modal-header">
                  <h2>🗑️ Delete Account</h2>
                  <button 
                    className="modal-close"
                    onClick={() => {
                      setShowDeleteConfirm(false)
                      setDeleteConfirmText('')
                    }}
                  >
                    ✕
                  </button>
                </div>

                <div className="modal-body">
                  <div className="warning-box">
                    <p className="warning-title">⚠️ This action is permanent</p>
                    <p>Once you delete your account, there is no going back. Please be certain.</p>
                  </div>

                  <div className="deletion-consequences">
                    <p className="consequences-title">What will be deleted:</p>
                    <ul>
                      <li>✕ Your account and login credentials</li>
                      <li>✕ Your profile information</li>
                      <li>✕ Your profile picture</li>
                      <li>✕ All your settings and preferences</li>
                    </ul>
                  </div>

                  <div className="form-group">
                    <label htmlFor="delete-confirm">
                      Type "<strong>DELETE</strong>" to confirm deletion:
                    </label>
                    <input
                      id="delete-confirm"
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value.toUpperCase())}
                      placeholder="Type DELETE"
                      className="delete-input"
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button 
                    className="btn btn-ghost"
                    onClick={() => {
                      setShowDeleteConfirm(false)
                      setDeleteConfirmText('')
                    }}
                    disabled={deleteLoading}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirmText !== 'DELETE' || deleteLoading}
                  >
                    {deleteLoading ? 'Deleting...' : 'Yes, Delete My Account'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Quick Links */}
          <div className="settings-section">
            <div className="section-header">
              <h2>Quick Links</h2>
            </div>

            <div className="links-grid">
              <Link href="/dashboard" className="link-item">
                <span>📊 Dashboard</span>
              </Link>
              <Link href="/profile" className="link-item">
                <span>👤 Profile</span>
              </Link>
              <Link href="/change-password" className="link-item">
                <span>🔑 Change Password</span>
              </Link>
              <Link href="/" className="link-item">
                <span>🏠 Home</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

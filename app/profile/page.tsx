'use client'

import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [profileImage, setProfileImage] = useState<string>('')
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    bio: '',
  })
  const [logoutLoading, setLogoutLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        router.push('/auth')
      } else {
        setUser(data.user)
        
        // Fetch profile data from database
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', data.user.id)
          .single()

        if (profileData) {
          setFormData({
            fullName: profileData.full_name || '',
            phone: profileData.phone || '',
            bio: profileData.bio || '',
          })
          if (profileData.avatar_url) {
            setProfileImage(profileData.avatar_url)
          }
        }
      }
      setLoading(false)
    }

    getUser()
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleLogout = async () => {
    setLogoutLoading(true)
    await supabase.auth.signOut()
    router.push('/auth')
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user?.id) return

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    setUploading(true)

    try {
      // Create unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `profile-pictures/${fileName}`

      // Upload to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(filePath, file, { upsert: true })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        alert('Error uploading image: ' + uploadError.message)
        setUploading(false)
        return
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('profiles')
        .getPublicUrl(filePath)

      const imageUrl = urlData.publicUrl

      // Save profile with image URL to database
      const { error: dbError } = await supabase
        .from('profiles')
        .upsert(
          {
            user_id: user.id,
            full_name: formData.fullName,
            phone: formData.phone,
            bio: formData.bio,
            avatar_url: imageUrl,
          },
          { onConflict: 'user_id' }
        )

      if (dbError) {
        console.error('Database error:', dbError)
        alert('Error saving profile: ' + dbError.message)
      } else {
        setProfileImage(imageUrl)
        alert('Profile picture updated successfully!')
        // Refresh user data
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (profileData) {
          setFormData({
            fullName: profileData.full_name || '',
            phone: profileData.phone || '',
            bio: profileData.bio || '',
          })
        }
      }
      setUploading(false)
    } catch (err) {
      console.error('Error:', err)
      alert('An error occurred while uploading')
      setUploading(false)
    }
  }

  const handleSaveProfile = async () => {
    if (!user?.id) {
      alert('User not found')
      return
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(
          {
            user_id: user.id,
            full_name: formData.fullName,
            phone: formData.phone,
            bio: formData.bio,
            email_address: user.email,
          },
          { onConflict: 'user_id' }
        )

      if (error) {
        console.error('Database error:', error)
        alert('Error updating profile: ' + error.message)
      } else {
        alert('Profile updated successfully!')
        setEditing(false)
        // Refresh user data
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (profileData) {
          setFormData({
            fullName: profileData.full_name || '',
            phone: profileData.phone || '',
            bio: profileData.bio || '',
          })
        }
      }
    } catch (err) {
      console.error('Error:', err)
      alert('An error occurred while updating profile')
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loader"></div>
        <p>Loading your profile...</p>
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

  const userInitial = user.email?.charAt(0).toUpperCase() || 'U'

  return (
    <div className="profile-container">
      {/* Sidebar */}
      <aside className="profile-sidebar">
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
            <Link href="/profile" className="nav-item active">
              <span className="nav-icon">👤</span>
              <span>Profile</span>
            </Link>
            <Link href="/settings" className="nav-item">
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
      <main className="profile-main">
        {/* Header */}
        <div className="profile-header">
          <h1>Your Profile</h1>
          <p>Manage your personal information and account details</p>
        </div>

        {/* Content */}
        <div className="profile-content">
          {/* Profile Card */}
          <div className="profile-card">
            <div className="profile-header-section">
              <div className="profile-avatar-container">
                <div className="profile-avatar-large">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="profile-avatar-image" />
                  ) : (
                    userInitial
                  )}
                </div>
                <label className="profile-upload-label">
                  {uploading ? (
                    <div className="upload-spinner"></div>
                  ) : (
                    <>
                      <span className="upload-icon">📷</span>
                      <span className="upload-text">Upload Photo</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="profile-upload-input"
                  />
                </label>
              </div>
              <div className="profile-header-text">
                <h2>{formData.fullName || 'User'}</h2>
                <p className="profile-email">{user.email}</p>
                <p className="profile-status">✓ Active Account</p>
              </div>
              {!editing && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setEditing(true)} className="btn-edit">
                    Edit Profile
                  </button>
                  <Link href={`/public/${user.id}`} className="btn-edit" style={{ background: 'linear-gradient(90deg, #06b6d4, #7c3aed)' }}>
                    View Public Profile
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Profile Form / Info */}
          <div className="profile-sections">
            {/* Personal Information */}
            <div className="profile-section">
              <div className="section-header">
                <h3>Personal Information</h3>
                {editing && (
                  <div className="section-actions">
                    <button onClick={handleSaveProfile} className="btn btn-primary btn-small">
                      Save Changes
                    </button>
                    <button onClick={() => setEditing(false)} className="btn btn-ghost btn-small">
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  {editing ? (
                    <input
                      id="fullName"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <p className="form-display">{formData.fullName || 'Not provided'}</p>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <p className="form-display">{user.email}</p>
                  <p className="form-hint">Email cannot be changed</p>
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  {editing ? (
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                    />
                  ) : (
                    <p className="form-display">{formData.phone || 'Not provided'}</p>
                  )}
                </div>

                <div className="form-group full-width">
                  <label htmlFor="bio">Bio</label>
                  {editing ? (
                    <textarea
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      placeholder="Tell us about yourself"
                      rows={4}
                    />
                  ) : (
                    <p className="form-display">{formData.bio || 'No bio added'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="profile-section">
              <div className="section-header">
                <h3>Account Information</h3>
              </div>

              <div className="info-grid">
                <div className="info-item">
                  <p className="info-label">Account Status</p>
                  <p className="info-value">
                    <span className="status-badge active">Active</span>
                  </p>
                </div>

                <div className="info-item">
                  <p className="info-label">Email Verified</p>
                  <p className="info-value">
                    {user.email_confirmed_at ? (
                      <span className="status-badge active">Verified</span>
                    ) : (
                      <span className="status-badge pending">Pending</span>
                    )}
                  </p>
                </div>

                <div className="info-item">
                  <p className="info-label">Member Since</p>
                  <p className="info-value">
                    {new Date(user.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>

                <div className="info-item">
                  <p className="info-label">Last Sign In</p>
                  <p className="info-value">
                    {user.last_sign_in_at
                      ? new Date(user.last_sign_in_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Just now'}
                  </p>
                </div>
              </div>
            </div>

            {/* Security */}
            <div className="profile-section">
              <div className="section-header">
                <h3>Security</h3>
              </div>

              <div className="security-options">
                <div className="security-item">
                  <div className="security-info">
                    <h4>Change Password</h4>
                    <p>Update your password regularly to keep your account secure</p>
                  </div>
                  <Link href="/change-password" className="btn btn-ghost">Change</Link>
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
            </div>

            {/* Quick Actions */}
            <div className="profile-section">
              <div className="section-header">
                <h3>Quick Actions</h3>
              </div>

              <div className="actions-list">
                <Link href="/dashboard" className="action-item">
                  <span>← Back to Dashboard</span>
                </Link>
                <Link href="/settings" className="action-item">
                  <span>⚙️ Go to Settings</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

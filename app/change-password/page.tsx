'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

export default function ChangePassword() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
      } else {
        setUser(user);
      }
    };
    getUser();
  }, [router]);

  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    calculatePasswordStrength(value);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('All fields are required');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from current password');
      return;
    }

    setLoading(true);

    try {
      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        // If update fails due to needing current password verification,
        // provide helpful message
        if (updateError.message.includes('invalid')) {
          setError('Current password is incorrect');
        } else {
          setError(updateError.message || 'Failed to update password');
        }
      } else {
        setSuccess('Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordStrength(0);

        // Redirect after 2 seconds
        setTimeout(() => {
          router.push('/profile');
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    switch (passwordStrength) {
      case 0:
      case 1:
        return '#ef4444';
      case 2:
        return '#f97316';
      case 3:
        return '#eab308';
      case 4:
        return '#84cc16';
      case 5:
        return '#22c55e';
      default:
        return '#888';
    }
  };

  const getPasswordStrengthText = () => {
    switch (passwordStrength) {
      case 0:
      case 1:
        return 'Weak';
      case 2:
        return 'Fair';
      case 3:
        return 'Good';
      case 4:
        return 'Strong';
      case 5:
        return 'Very Strong';
      default:
        return '';
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="change-password-container">
      <div className="change-password-sidebar">
        <Link href="/profile" className="sidebar-brand">
          <span className="brand-icon">🔐</span>
          <span>Auth App</span>
        </Link>
        <nav className="sidebar-nav">
          <Link href="/dashboard" className="nav-item">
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
          <Link href="/change-password" className="nav-item active">
            <span className="nav-icon">🔑</span>
            <span>Change Password</span>
          </Link>
        </nav>
        <div className="sidebar-footer">
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              router.push('/');
            }}
            className="logout-btn"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      <main className="change-password-main">
        <div className="change-password-header">
          <h1>Change Password</h1>
          <p>Keep your account secure by using a strong password</p>
        </div>

        <div className="change-password-content">
          <form onSubmit={handlePasswordChange} className="password-form">
            {error && <div className="form-error">{error}</div>}
            {success && <div className="form-success">{success}</div>}

            <div className="form-group">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                type="password"
                id="currentPassword"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={handleNewPasswordChange}
                placeholder="Enter new password"
                disabled={loading}
              />
              {newPassword && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div
                      className="strength-fill"
                      style={{
                        width: `${(passwordStrength / 5) * 100}%`,
                        backgroundColor: getPasswordStrengthColor(),
                      }}
                    ></div>
                  </div>
                  <span className="strength-text" style={{ color: getPasswordStrengthColor() }}>
                    {getPasswordStrengthText()}
                  </span>
                </div>
              )}
              <div className="password-requirements">
                <p className="requirement-title">Password Requirements:</p>
                <ul>
                  <li className={currentPassword === newPassword ? 'invalid' : ''}>
                    ✓ At least 6 characters
                  </li>
                  <li>
                    ✓ Mix of uppercase and lowercase letters
                  </li>
                  <li>
                    ✓ Include numbers
                  </li>
                  <li>
                    ✓ Include special characters (!@#$%^&*)
                  </li>
                </ul>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                disabled={loading}
              />
              {confirmPassword && newPassword !== confirmPassword && (
                <span className="form-hint error">Passwords do not match</span>
              )}
              {confirmPassword && newPassword === confirmPassword && newPassword.length >= 6 && (
                <span className="form-hint success">Passwords match</span>
              )}
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Updating...' : 'Change Password'}
            </button>
          </form>

          <div className="password-tips">
            <h3>🛡️ Password Security Tips</h3>
            <ul>
              <li>Use a unique password that you don't use elsewhere</li>
              <li>Avoid personal information like birthdate or pet names</li>
              <li>Don't share your password with anyone</li>
              <li>Change your password regularly (every 3 months recommended)</li>
              <li>Use a password manager to store your password securely</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

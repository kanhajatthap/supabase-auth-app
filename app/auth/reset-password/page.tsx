'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    // Check if there's a valid session from the reset link
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setHasToken(true);
      } else {
        setError('Invalid or expired reset link. Please request a new password reset.');
        setTimeout(() => {
          router.push('/forgot-password');
        }, 3000);
      }
    };

    checkSession();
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

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message || 'Failed to update password');
      } else {
        setSuccess('✅ Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          router.push('/auth');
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

  if (!hasToken) {
    return (
      <div className="auth-container">
        <div className="auth-wrapper">
          <div className="auth-branding">
            <div className="auth-branding-content">
              <Link href="/" className="auth-logo">
                <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" fill="none">
                  <rect x="0" y="0" width="64" height="64" rx="12" fill="#0EA5A4"/>
                  <circle cx="22" cy="24" r="10" fill="#60A5FA" />
                  <path d="M34 18 L46 30 L34 42" stroke="#F472B6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="46" cy="46" r="6" fill="#F59E0B" />
                </svg>
                <span>Supabase Auth</span>
              </Link>
              <div className="auth-branding-text">
                <h2>Reset Your Password</h2>
                <p>Validating your reset link...</p>
              </div>
            </div>
          </div>
          <div className="auth-form-side">
            <div className="auth-form-container">
              <div className="error-message" style={{ marginBottom: '1rem' }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
              </div>
              <Link href="/forgot-password" className="btn-submit" style={{ textAlign: 'center', display: 'block' }}>
                Back to Password Reset
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Left side - Branding */}
        <div className="auth-branding">
          <div className="auth-branding-content">
            <Link href="/" className="auth-logo">
              <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" fill="none">
                <rect x="0" y="0" width="64" height="64" rx="12" fill="#0EA5A4"/>
                <circle cx="22" cy="24" r="10" fill="#60A5FA" />
                <path d="M34 18 L46 30 L34 42" stroke="#F472B6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="46" cy="46" r="6" fill="#F59E0B" />
              </svg>
              <span>Supabase Auth</span>
            </Link>

            <div className="auth-branding-text">
              <h2>Create New Password</h2>
              <p>Enter a strong password to secure your account and regain access.</p>
              <ul className="auth-features">
                <li>🔒 Secure password reset</li>
                <li>💪 Strong password required</li>
                <li>⚡ Instant account access</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right side - Form */}
        <div className="auth-form-side">
          <div className="auth-form-container">
            <h1>Reset Password</h1>
            <p className="auth-form-subtitle">Enter a new strong password for your account</p>

            <form onSubmit={handleResetPassword} className="auth-form">
              {error && (
                <div className="error-message">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="success-message">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>{success}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={handleNewPasswordChange}
                  disabled={loading}
                  required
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
              </div>

              <div className="form-group">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                />
                {confirmPassword && newPassword !== confirmPassword && (
                  <span className="form-hint error">Passwords do not match</span>
                )}
                {confirmPassword && newPassword === confirmPassword && newPassword.length >= 6 && (
                  <span className="form-hint success">Passwords match ✓</span>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-submit"
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>

            {/* Back to Auth */}
            <div className="auth-toggle">
              <p>
                Remember your password?{' '}
                <Link href="/auth" className="toggle-link">
                  Back to Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

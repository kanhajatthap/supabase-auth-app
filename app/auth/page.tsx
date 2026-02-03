'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'

export default function AuthPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState('')

  // 🔐 If already logged in → redirect to dashboard
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.push('/dashboard')
      }
    })
  }, [router])

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    setErrorMsg('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setErrorMsg(error.message)
    } else {
      setErrorMsg('')
      alert('✅ Signup successful! Please check your email for confirmation and then login.')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setIsSignup(false)
    }

    setLoading(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setErrorMsg(error.message)
    } else if (data.session) {
      router.push('/dashboard')
    }

    setLoading(false)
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
              <h2>Secure Access</h2>
              <p>Build powerful applications with enterprise-grade authentication and role-based access control.</p>
              <ul className="auth-features">
                <li>✓ Secure login & signup</li>
                <li>✓ Session management</li>
                <li>✓ Protected dashboards</li>
                <li>✓ Role-based access</li>
              </ul>
            </div>
          </div>

          <div className="auth-gradient-bg" aria-hidden></div>
        </div>

        {/* Right side - Form */}
        <div className="auth-form-container">
          <div className="auth-form-wrapper">
            <div className="auth-form-header">
              <h1>{isSignup ? 'Create Account' : 'Welcome Back'}</h1>
              <p>{isSignup ? 'Sign up to get started' : 'Sign in to your account'}</p>
            </div>

            <form onSubmit={isSignup ? handleSignup : handleLogin} className="auth-form">
              {/* Email Input */}
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              {/* Password Input */}
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              {/* Confirm Password (Signup only) */}
              {isSignup && (
                <div className="form-group">
                  <label htmlFor="confirm-password">Confirm Password</label>
                  <input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              )}

              {/* Error Message */}
              {errorMsg && (
                <div className="error-message">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-submit"
              >
                {loading ? 'Loading...' : (isSignup ? 'Create Account' : 'Sign In')}
              </button>

              {/* Forgot Password Link */}
              {!isSignup && (
                <div className="forgot-password-link">
                  <Link href="/forgot-password">Forgot your password?</Link>
                </div>
              )}
            </form>

            {/* Toggle Signup/Login */}
            <div className="auth-toggle">
              {!isSignup ? (
                <p>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignup(true)
                      setErrorMsg('')
                    }}
                    className="toggle-link"
                  >
                    Sign up
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignup(false)
                      setErrorMsg('')
                    }}
                    className="toggle-link"
                  >
                    Sign in
                  </button>
                </p>
              )}
            </div>

            {/* Back to Home */}
            <div className="auth-back-link">
              <Link href="/">← Back to Home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

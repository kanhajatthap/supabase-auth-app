"use client"

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function Header() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)

  // Check session + subscribe to auth changes
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUser(data.user)
    }

    getUser()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">

        {/* Logo */}
        <Link href="/" className="logo" aria-label="Home">
          <span className="logo-svg" aria-hidden>
            <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" fill="none">
              <rect x="0" y="0" width="64" height="64" rx="12" fill="#0EA5A4"/>
              <circle cx="22" cy="24" r="10" fill="#60A5FA" />
              <path d="M34 18 L46 30 L34 42" stroke="#F472B6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="46" cy="46" r="6" fill="#F59E0B" />
            </svg>
          </span>
          <span className="logo-text">Supabase <span className="accent">Auth</span></span>
        </Link>

        {/* Menu + Auth Buttons */}
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/" className="nav-link">Home</Link>
          
          {user && (
            <Link href="/dashboard" className="nav-link">Dashboard</Link>
          )}

          {!user && (
            <>
              <Link href="/auth" className="nav-link btn ghost">Login / Signup</Link>
            </>
          )}

          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="font-medium text-sm">{user.email}</span>
              <button onClick={handleLogout} className="btn ghost" style={{ padding: '0.45rem 0.75rem' }}>Logout</button>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}

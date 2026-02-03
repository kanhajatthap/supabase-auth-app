import Link from 'next/link'

export default function Hero() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero hero-bg">
        <div className="hero-inner">
          <div className="hero-graphic" aria-hidden>
            <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" className="ai-graphic">
              <defs>
                <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
                <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="8" stdDeviation="12" floodOpacity="0.15" />
                </filter>
              </defs>

              {/* Background circles */}
              <circle cx="80" cy="100" r="90" fill="url(#grad1)" opacity="0.08" />
              <circle cx="320" cy="280" r="110" fill="url(#grad2)" opacity="0.06" />

              {/* Main dashboard card */}
              <g filter="url(#shadow)">
                <rect x="50" y="80" width="300" height="240" rx="24" fill="white" stroke="url(#grad1)" strokeWidth="2" />

                {/* Header bar */}
                <rect x="50" y="80" width="300" height="50" rx="24" fill="url(#grad1)" />

                {/* Header text */}
                <circle cx="70" cy="105" r="6" fill="white" opacity="0.8" />
                <rect x="85" y="100" width="50" height="10" rx="5" fill="white" opacity="0.7" />
                <rect x="145" y="100" width="140" height="10" rx="5" fill="white" opacity="0.5" />

                {/* Close buttons */}
                <circle cx="330" cy="105" r="6" fill="white" opacity="0.4" />
                <circle cx="310" cy="105" r="6" fill="white" opacity="0.4" />
                <circle cx="290" cy="105" r="6" fill="white" opacity="0.4" />

                {/* Content area */}
                <g opacity="0.9">
                  {/* Lock icon */}
                  <g transform="translate(90, 150)">
                    <rect x="0" y="8" width="40" height="32" rx="6" fill="none" stroke="url(#grad1)" strokeWidth="2.5" />
                    <path d="M 12 8 Q 12 0 20 0 Q 28 0 28 8" fill="none" stroke="url(#grad1)" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="20" cy="22" r="3" fill="url(#grad1)" />
                    <path d="M 20 22 L 20 28" stroke="url(#grad1)" strokeWidth="2.5" strokeLinecap="round" />
                  </g>

                  {/* User icon */}
                  <g transform="translate(200, 150)">
                    <circle cx="10" cy="8" r="6" stroke="url(#grad2)" strokeWidth="2.5" fill="none" />
                    <path d="M 2 22 Q 2 16 10 16 Q 18 16 18 22" fill="none" stroke="url(#grad2)" strokeWidth="2.5" strokeLinecap="round" />
                  </g>

                  {/* Dashboard grid */}
                  <g transform="translate(80, 200)">
                    <rect x="0" y="0" width="18" height="18" rx="3" fill="url(#grad1)" opacity="0.6" />
                    <rect x="28" y="0" width="18" height="18" rx="3" fill="url(#grad1)" opacity="0.5" />
                    <rect x="56" y="0" width="18" height="18" rx="3" fill="url(#grad2)" opacity="0.5" />
                    <rect x="0" y="28" width="18" height="18" rx="3" fill="url(#grad2)" opacity="0.6" />
                    <rect x="28" y="28" width="18" height="18" rx="3" fill="url(#grad1)" opacity="0.4" />
                    <rect x="56" y="28" width="18" height="18" rx="3" fill="url(#grad1)" opacity="0.5" />
                  </g>
                </g>

                {/* Stats bars */}
                <g transform="translate(230, 200)">
                  <rect x="0" y="0" width="4" height="35" rx="2" fill="url(#grad1)" opacity="0.7" />
                  <rect x="10" y="8" width="4" height="27" rx="2" fill="url(#grad2)" opacity="0.7" />
                  <rect x="20" y="15" width="4" height="20" rx="2" fill="url(#grad1)" opacity="0.6" />
                </g>
              </g>

              {/* Floating elements */}
              <g className="float-animation">
                <circle cx="340" cy="120" r="8" fill="url(#grad1)" opacity="0.7" />
                <circle cx="60" cy="300" r="6" fill="url(#grad2)" opacity="0.6" />
                <rect x="310" y="280" width="12" height="12" rx="2" fill="url(#grad1)" opacity="0.5" />
              </g>
            </svg>
          </div>

          <div className="hero-content">
            <div className="hero-badge">🚀 Next.js + Supabase</div>
            <h1 className="hero-title">Secure Authentication & Role-Based Dashboards</h1>
            <p className="hero-sub">Build modern SaaS applications, client portals, and internal tools with enterprise-grade authentication, user-specific data isolation, and role-based access control.</p>

            <div className="hero-ctas">
              <Link href="/auth" className="btn primary">Get started free</Link>
              <Link href="#features" className="btn ghost">Explore features</Link>
            </div>

            <div className="hero-note">✓ Secure login/signup  ✓ Protected pages  ✓ User dashboards</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">
        <div className="features-inner">
          <div className="section-header">
            <h2>Everything You Need</h2>
            <p>Built for modern web applications</p>
          </div>

          <div className="features-grid">
            {/* Feature 1 */}
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Secure Authentication</h3>
              <p>Email/password login with Supabase. Session management and token handling built-in.</p>
            </div>

            {/* Feature 2 */}
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Role-Based Access</h3>
              <p>Implement admin, user, and client roles. Protect pages based on user permissions.</p>
            </div>

            {/* Feature 3 */}
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>User Dashboards</h3>
              <p>Each user sees their own data. Personalized dashboard experience out of the box.</p>
            </div>

            {/* Feature 4 */}
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Real-time Updates</h3>
              <p>Leverage Supabase realtime features for live data synchronization.</p>
            </div>

            {/* Feature 5 */}
            <div className="feature-card">
              <div className="feature-icon">🎨</div>
              <h3>Modern Design</h3>
              <p>Clean, responsive UI built with Next.js and custom CSS. Works on all devices.</p>
            </div>

            {/* Feature 6 */}
            <div className="feature-card">
              <div className="feature-icon">🔧</div>
              <h3>Easy to Extend</h3>
              <p>Well-structured codebase. Add profiles, settings, admin panels, and CRUD operations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="usecases-section">
        <div className="usecases-inner">
          <div className="section-header">
            <h2>Perfect For</h2>
            <p>Multiple application types</p>
          </div>

          <div className="usecases-grid">
            <div className="usecase-card">
              <h3>SaaS Dashboards</h3>
              <p>Multi-tenant applications with user-specific analytics and settings.</p>
            </div>
            <div className="usecase-card">
              <h3>Client Portals</h3>
              <p>Give clients secure access to their projects, documents, and data.</p>
            </div>
            <div className="usecase-card">
              <h3>Admin Systems</h3>
              <p>Internal management tools with different permission levels.</p>
            </div>
            <div className="usecase-card">
              <h3>Company Tools</h3>
              <p>Employee platforms with role-based features and team collaboration.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2>Ready to build?</h2>
          <p>Get started with secure authentication and role-based dashboards in minutes.</p>
          <div className="cta-buttons">
            <Link href="/auth" className="btn primary btn-large">Create your account</Link>
            <Link href="/auth" className="btn ghost btn-large">Sign in instead</Link>
          </div>
        </div>
      </section>
    </>
  )
}

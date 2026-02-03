import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="footer-brand">
          <Link href="/" className="logo">
            <span className="logo-svg" aria-hidden>
              <svg viewBox="0 0 32 32" width="28" height="28" xmlns="http://www.w3.org/2000/svg" fill="none">
                <rect width="32" height="32" rx="6" fill="#06b6d4" />
                <path d="M8 20c4-6 12-6 14-2" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span className="logo-text">Supabase <span className="accent">Auth</span></span>
          </Link>
          <p className="footer-desc">Learning project — explore code and flows.</p>
        </div>

        <div className="footer-center">
          <nav className="footer-nav" aria-label="Footer">
            <Link href="/" className="footer-link">Home</Link>
            <Link href="/auth" className="footer-link">Auth</Link>
            <Link href="/dashboard" className="footer-link">Dashboard</Link>
            <Link href="/about" className="footer-link">About</Link>
          </nav>
        </div>

        <div className="footer-right">
          <div className="social-links">
            <a className="social-link" href="https://github.com/" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.28 3.438 9.75 8.205 11.33.6.11.82-.26.82-.58 0-.29-.01-1.05-.016-2.06-3.34.73-4.04-1.61-4.04-1.61-.546-1.39-1.333-1.76-1.333-1.76-1.089-.74.083-.73.083-.73 1.205.085 1.84 1.24 1.84 1.24 1.07 1.83 2.807 1.3 3.492.995.108-.774.418-1.3.76-1.6-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.236-3.22-.124-.303-.536-1.523.116-3.176 0 0 1.008-.322 3.3 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.005.404 2.288-1.552 3.293-1.23 3.293-1.23.655 1.653.243 2.873.12 3.176.77.84 1.234 1.91 1.234 3.22 0 4.61-2.806 5.625-5.48 5.92.43.37.815 1.096.815 2.21 0 1.596-.014 2.88-.014 3.27 0 .32.216.694.825.576C20.565 22.244 24 17.776 24 12.5 24 5.87 18.627.5 12 .5z"/></svg>
            </a>
            <a className="social-link" href="https://twitter.com/" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53A4.48 4.48 0 0 0 22.43 1s-2 .94-3 1.18A4.48 4.48 0 0 0 16.11 1c-2.5 0-4.5 2.2-4 4.6A12.8 12.8 0 0 1 3 2.1S1 6 5 8c-.5 3.6 2 6.2 5 6.8A4.5 4.5 0 0 1 6 15v.05c0 2.3 1.5 4.4 3.7 4.9A4.5 4.5 0 0 1 4 21a12.8 12.8 0 0 0 7 2c8.3 0 12.8-7 12.8-13v-.6A9 9 0 0 0 23 3z"/></svg>
            </a>
            <a className="social-link" href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M4.98 3.5C3.34 3.5 2 4.85 2 6.48c0 1.62 1.34 2.98 2.98 2.98h.03C6.63 9.46 8 8.11 8 6.48 8 4.85 6.63 3.5 4.98 3.5zM2 21h6V10H2v11zM10 10v11h6v-6.2c0-3.32 4-3.58 4 0V21h6v-7.3c0-6.55-7.5-6.3-10.5-3.08V10h-5z"/></svg>
            </a>
          </div>

          <div className="footer-copy">© {new Date().getFullYear()} Supabase Auth — Built for learning</div>
        </div>
      </div>
    </footer>
  )
}

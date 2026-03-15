import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout({ children, title = 'Tender Intelligence Platform' }) {
  const { user, logout, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <Head>
        <title>{title} | Tender Intelligence</title>
        <meta name="description" content="AI-powered tender discovery, analysis, and eligibility platform for Indian businesses." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </Head>

      <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
        {/* Navbar */}
        <nav className="sticky top-0 z-50 bg-gray-950/90 backdrop-blur-xl border-b border-gray-800/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo */}
              <Link href="/" className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow-lg">
                  T
                </div>
                <span className="font-bold text-white text-sm hidden sm:block">Tender Intelligence</span>
              </Link>

              {/* Desktop nav */}
              <div className="hidden md:flex items-center gap-6">
                <NavLink href="/">Home</NavLink>
                <NavLink href="/tenders">Tenders</NavLink>
                <NavLink href="/about">About</NavLink>
                {isAuthenticated ? (
                  <>
                    <Link href="/dashboard" className="text-sm text-gray-300 hover:text-white transition-colors">
                      Dashboard
                    </Link>
                    <button
                      onClick={logout}
                      className="text-sm text-gray-400 hover:text-red-400 transition-colors"
                    >
                      Logout
                    </button>
                    <div className="flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 px-3 py-1.5 rounded-full">
                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
                        {user?.company_name?.[0]}
                      </div>
                      <span className="text-xs text-blue-400 font-medium">{user?.company_name}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="text-sm text-gray-300 hover:text-white transition-colors">
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl transition-colors shadow-lg shadow-blue-600/20"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>

              {/* Mobile hamburger */}
              <button
                className="md:hidden text-gray-400 hover:text-white"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {menuOpen
                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  }
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {menuOpen && (
            <div className="md:hidden border-t border-gray-800 bg-gray-950 px-4 py-3 space-y-2">
              <MobileLink href="/" onClick={() => setMenuOpen(false)}>Home</MobileLink>
              <MobileLink href="/tenders" onClick={() => setMenuOpen(false)}>Tenders</MobileLink>
              <MobileLink href="/about" onClick={() => setMenuOpen(false)}>About</MobileLink>
              {isAuthenticated ? (
                <>
                  <MobileLink href="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</MobileLink>
                  <button onClick={logout} className="block w-full text-left text-sm text-red-400 py-2">Logout</button>
                </>
              ) : (
                <>
                  <MobileLink href="/login" onClick={() => setMenuOpen(false)}>Login</MobileLink>
                  <MobileLink href="/register" onClick={() => setMenuOpen(false)}>Register</MobileLink>
                </>
              )}
            </div>
          )}
        </nav>

        {/* Page content */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="border-t border-gray-800 py-8 text-center text-xs text-gray-500">
          <p>© 2026 Tender Intelligence Platform. Built with AI-powered technology.</p>
        </footer>
      </div>
    </>
  );
}

function NavLink({ href, children }) {
  return (
    <Link href={href} className="text-sm text-gray-400 hover:text-white transition-colors font-medium">
      {children}
    </Link>
  );
}

function MobileLink({ href, onClick, children }) {
  return (
    <Link href={href} onClick={onClick} className="block text-sm text-gray-300 hover:text-white py-2 transition-colors">
      {children}
    </Link>
  );
}

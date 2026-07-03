import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser, useClerk, SignInButton } from '@clerk/clerk-react'

export default function Navbar() {
  const { user, isSignedIn } = useUser()
  const { signOut } = useClerk()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white border-b border-green-100">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-[68px] flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-end gap-0.5">
            <span className="text-[22px] font-extrabold text-slate-900 tracking-tight">resume</span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 mb-2 ml-0.5" />
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-9">
            {[
              { label: 'Home',         to: '/' },
              { label: 'Features',     to: '/features' },
              { label: 'Testimonial', to: '/testimonials' },
              { label: 'Contact',      to: '/contact' },
            ].map(({ label, to }) => (
              <Link
                key={label}
                to={to}
                className="text-[13.5px] font-medium text-slate-500 hover:text-green-600 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2"
                >
                  <img
                    src={user.imageUrl}
                    alt={user.fullName}
                    className="w-9 h-9 rounded-full object-cover border-2 border-green-300"
                  />
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-400 hidden md:block">
                    <path d="m6 9 6 6 6-6"/>
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-100 rounded-2xl py-1 z-50 shadow-lg">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                      <img src={user.imageUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800 truncate">{user.fullName}</p>
                        <p className="text-xs text-slate-400 truncate">{user.primaryEmailAddress?.emailAddress}</p>
                      </div>
                    </div>
                    <Link to="/app" onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition">
                      Dashboard
                    </Link>
                    <Link to="/profile" onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition">
                      Profile
                    </Link>
                    <button onClick={() => signOut({ redirectUrl: '#' })}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition">
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <SignInButton mode="modal" afterSignInUrl="/app">
                  <button className="hidden md:block text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 px-5 py-2 rounded-full transition">
                    Login
                  </button>
                </SignInButton>
                <SignInButton mode="modal" afterSignInUrl="/app">
                  <button className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition">
                    Get started
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
                    </svg>
                  </button>
                </SignInButton>
              </>
            )}

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen(true)} className="md:hidden">
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 5h16M4 12h16M4 19h16"/>
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center gap-8 text-lg md:hidden transition-all duration-300 ${menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        {['Home','Features','Testimonials','Contact'].map(l => (
          <a key={l} href="#" onClick={() => setMenuOpen(false)} className="text-white font-medium">{l}</a>
        ))}
        <button onClick={() => setMenuOpen(false)}
          className="mt-4 w-10 h-10 bg-green-500 text-white rounded-xl flex items-center justify-center font-bold">
          ✕
        </button>
      </div>
    </>
  )
}
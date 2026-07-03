import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useUser, useClerk, SignInButton } from "@clerk/clerk-react";

const Navbar = () => {
  const { user, isSignedIn } = useUser();
  const { signOut } = useClerk();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Features", to: "/features" },
    { label: "About", to: "/about" },
    { label: "Privacy", to: "/privacy" },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white border-b border-green-100">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-[68px] flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-end gap-1">
            <span className="text-2xl font-extrabold text-slate-900">
              resume
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 mb-1"></span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="text-sm font-medium text-slate-600 hover:text-green-600 transition"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Right Section */}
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
                    className="w-9 h-9 rounded-full border object-cover"
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border">

                    <div className="px-4 py-3 border-b">
                      <p className="font-semibold">{user.fullName}</p>
                      <p className="text-xs text-gray-500">
                        {user.primaryEmailAddress?.emailAddress}
                      </p>
                    </div>

                    <Link
                      to="/app"
                      className="block px-4 py-3 hover:bg-gray-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Dashboard
                    </Link>

                    <Link
                      to="/profile"
                      className="block px-4 py-3 hover:bg-gray-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Profile
                    </Link>

                    <button
                      className="w-full text-left px-4 py-3 text-red-500 hover:bg-red-50"
                      onClick={() => signOut({ redirectUrl: "/" })}
                    >
                      Sign Out
                    </button>

                  </div>
                )}
              </div>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="hidden md:block border px-5 py-2 rounded-full hover:bg-gray-100">
                    Login
                  </button>
                </SignInButton>

                <SignInButton mode="modal">
                  <button className="bg-green-500 text-white px-5 py-2 rounded-full hover:bg-green-600">
                    Get Started
                  </button>
                </SignInButton>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              ☰
            </button>

          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t shadow">

          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className="block px-6 py-4 border-b hover:bg-gray-50"
            >
              {item.label}
            </Link>
          ))}

        </div>
      )}
    </>
  );
};

export default Navbar;
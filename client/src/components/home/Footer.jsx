import React from "react";
import { Link } from "react-router-dom";
import { FaLinkedin, FaTwitter, FaYoutube } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="w-full mt-40 bg-gray-950 text-gray-400 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-16 lg:px-24 py-16">
        <div className="flex flex-col lg:flex-row justify-between gap-12">

          {/* Left Section */}
          <div className="flex flex-col md:flex-row gap-12 md:gap-20">

            {/* Logo */}
            <div>
              <Link to="/" className="inline-block mb-4">
                <img
                  src="/logo.svg"
                  alt="Resume Builder"
                  className="h-11 w-auto"
                  style={{ filter: "invert(1)" }}
                />
              </Link>

              <p className="text-sm max-w-xs leading-6">
                Build modern resumes and grow your career with confidence.
              </p>
            </div>

            {/* Footer Links */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-16 gap-y-10">

              {/* Product */}
              <div>
                <h3 className="text-white font-semibold mb-4">Product</h3>

                <ul className="space-y-3 text-sm">
                  <li>
                    <Link to="/" className="hover:text-green-400 transition">
                      Home
                    </Link>
                  </li>

                  <li>
                    <Link to="/features" className="hover:text-green-400 transition">
                      Features
                    </Link>
                  </li>

                  <li>
                    <Link to="/about" className="hover:text-green-400 transition">
                      About
                    </Link>
                  </li>

                  <li>
                    <Link to="/app" className="hover:text-green-400 transition">
                      Dashboard
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Resources */}
              <div>
                <h3 className="text-white font-semibold mb-4">Resources</h3>

                <ul className="space-y-3 text-sm">

                  <li>
                    <Link to="/profile" className="hover:text-green-400 transition">
                      Profile
                    </Link>
                  </li>

                  <li>
                    <Link to="/login" className="hover:text-green-400 transition">
                      Login
                    </Link>
                  </li>

                  <li>
                    
                     <a href="#"
                      className="flex items-center gap-2 hover:text-green-400 transition"
                    >
                      Careers

                      <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded">
                        Hiring
                      </span>
                    </a>
                  </li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h3 className="text-white font-semibold mb-4">Legal</h3>

                <ul className="space-y-3 text-sm">
                  <li>
                    <Link to="/privacy" className="hover:text-green-400 transition">
                      Privacy Policy
                    </Link>
                  </li>

                  <li>
                    <Link to="/term" className="hover:text-green-400 transition">
                      Terms of Service
                    </Link>
                  </li>
                </ul>
              </div>

            </div>
          </div>

          {/* Right Section */}
          <div className="flex flex-col lg:items-end text-left lg:text-right max-w-sm">

            <p className="text-sm leading-relaxed mb-6">
              Making every customer feel valued — no matter the size of your
              audience.
            </p>

            {/* Social Icons */}
            <div className="flex gap-5 mb-8">

              <a href="#" className="hover:text-green-400 transition">
                <FaLinkedin size={22} />
              </a>

              <a href="#" className="hover:text-green-400 transition">
                <FaTwitter size={22} />
              </a>

              <a href="#" className="hover:text-green-400 transition">
                <FaYoutube size={22} />
              </a>

            </div>

            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Verma Group. All rights reserved.
            </p>

          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
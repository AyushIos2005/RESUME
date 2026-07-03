import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="w-full mt-40 bg-gray-950 text-gray-400 border-t border-white/10">
      
      <div className="max-w-7xl mx-auto px-6 md:px-16 lg:px-24 py-16">
        <div className="flex flex-col lg:flex-row justify-between gap-12">

          {/* LEFT SECTION */}
          <div className="flex flex-col md:flex-row gap-12 md:gap-20">

            {/* Logo */}
            <div>
              <Link to="/" className="inline-block mb-4">
                <img src="/logo.svg" alt="logo" className="h-11 w-auto" style={{ filter: "invert(1)" }} />
              </Link>
              <p className="text-sm max-w-xs">
                Build modern resumes and grow your career with confidence.
              </p>
            </div>

            {/* Links Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-16 gap-y-10">

              {/* Product */}
              <div>
                <p className="text-white font-semibold mb-4">Product</p>
                <ul className="space-y-3 text-sm">
                  <li><Link to="/" className="hover:text-green-400">Home</Link></li>
                  <li><a href="#Features" className="hover:text-green-400">Features</a></li>
                  <li><Link to="/testimonial" className="hover:text-green-400">Testimonials</Link></li>
                  <li><Link to="/contact" className="hover:text-green-400">Contact</Link></li>
                </ul>
              </div>

              {/* Resources */}
              <div>
                <p className="text-white font-semibold mb-4">Resources</p>
                <ul className="space-y-3 text-sm">
                  <li><Link to="/joincommunity" className="hover:text-green-400">Community</Link></li>
                  <li>
                    <a href="#" className="flex items-center gap-2 hover:text-green-400">
                      Careers
                      <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded">
                        Hiring
                      </span>
                    </a>
                  </li>
                  <li>
                  <Link to="/about" className="hover:text-green-400">
                          About Us
                  </Link>
                  </li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <p className="text-white font-semibold mb-4">Legal</p>
                <ul className="space-y-3 text-sm">
                  <li><Link to="/privacy" className="hover:text-green-400">Privacy Policy</Link></li>
                  <li><Link to="/term" className="hover:text-green-400">Terms of Service</Link></li>
                </ul>
              </div>

            </div>
          </div>

          {/* RIGHT SECTION */}
          <div className="flex flex-col lg:items-end text-left lg:text-right max-w-sm">
            
            <p className="text-sm leading-relaxed mb-6">
              Making every customer feel valued — no matter the size of your audience.
            </p>

            {/* Social Icons */}
            <div className="flex gap-5 mb-8 text-xl">
              <a href="#" className="hover:text-green-400 transition">
                <i className="lucide lucide-dribbble"></i>
              </a>
              <a href="#" className="hover:text-green-400 transition">
                <i className="lucide lucide-linkedin"></i>
              </a>
              <a href="#" className="hover:text-green-400 transition">
                <i className="lucide lucide-twitter"></i>
              </a>
              <a href="#" className="hover:text-green-400 transition">
                <i className="lucide lucide-youtube"></i>
              </a>
            </div>

            {/* Copyright */}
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
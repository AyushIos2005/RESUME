import React from "react";
import { Outlet } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import Navbar from "../components/Navbar";

const Layout = () => {
  return (
    <div className="min-h-screen">

      {/* ✅ Always visible navbar */}
      <Navbar />

      {/* ✅ Protected content */}
      <SignedIn>
        <Outlet />
      </SignedIn>

      {/* ❌ If not signed in */}
      <SignedOut>
        <RedirectToSignIn redirectUrl="/login" />
      </SignedOut>

    </div>
  );
};

export default Layout;
import React from "react";
import { SignIn, SignUp } from "@clerk/clerk-react";

const Login = () => {
  const query = new URLSearchParams(window.location.search);
  const state = query.get("state") || "login";

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="sm:w-[400px] w-full bg-white shadow-md rounded-2xl p-6">

        {state === "login" ? (
          <>
            <h1 className="text-2xl font-semibold text-center mb-4">
              Login
            </h1>

            <SignIn
              path="/login"
              routing="path"
              signUpUrl="/login?state=signup"
              afterSignInUrl="/app"
            />
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-center mb-4">
              Sign Up
            </h1>

            <SignUp
              path="/login"
              routing="path"
              signInUrl="/login?state=login"
              afterSignUpUrl="/app"
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
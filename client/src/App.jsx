import React from "react";
import { Routes, Route } from "react-router-dom";
import "./index.css";
import Layout from "./pages/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import Preview from "./pages/Preview";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Privacy from "./pages/Privacy";
import Term from "./pages/Term";
import About from "./pages/About";
import Features from "./pages/Features";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public Pages */}
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="features" element={<Features />} />
        <Route path="profile" element={<Profile />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="term" element={<Term />} />

        {/* Dashboard */}
        <Route path="app">
          <Route index element={<Dashboard />} />
          <Route path="builder/:resumeId" element={<ResumeBuilder />} />
        </Route>
      </Route>

      {/* Standalone Pages */}
      <Route path="/view/:resumeId" element={<Preview />} />
      <Route path="/login" element={<Login />} />

      {/* 404 */}
      <Route
        path="*"
        element={
          <h1 className="text-center mt-20 text-3xl font-bold">
            404 - Page Not Found
          </h1>
        }
      />
    </Routes>
  );
};

export default App;
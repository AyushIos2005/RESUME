import React from 'react';
import { Routes, Route } from 'react-router-dom';

import Layout from ' @/pages/Layout';
import Home from ' @/pages/Home';
import Dashboard from ' @/pages/Dashboard';
import ResumeBuilder from ' @/pages/ResumeBuilder';
import Preview from ' @/pages/Preview';
import Login from ' @/pages/Login';
import Profile from ' @/pages/Profile';
import ContactSection from " @/pages/ContactSection";
import JoinCommunity from " @/pages/JoinCommunity";
import Privacy from " @/pages/Privacy";
import Term from " @/pages/Term";
import About from " @/pages/About";

const App = () => {
  return (
    <Routes>

      {/* ✅ SINGLE LAYOUT */}
      <Route path="/" element={<Layout />}>

        {/* Public Pages */}
        <Route index element={<Home />} />
        <Route path="profile" element={<Profile />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<ContactSection />} />
        <Route path="joincommunity" element={<JoinCommunity />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="term" element={<Term />} />

        {/* App Pages */}
        <Route path="app">
          <Route index element={<Dashboard />} />
          <Route path="builder/:resumeId" element={<ResumeBuilder />} />
        </Route>

      </Route>

      {/* Standalone Pages */}
      <Route path="/view/:resumeId" element={<Preview />} />
      <Route path="/login" element={<Login />} />

      {/* 404 */}
      <Route path="*" element={<h1 className="text-center mt-20 text-2xl">404 - Page Not Found</h1>} />
      
    </Routes>
  );
};

export default App;
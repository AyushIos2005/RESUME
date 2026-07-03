import React from "react";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-300 px-6 py-20">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Privacy Policy
        </h1>
        <p className="text-gray-400 mb-10">
          Last updated: April 2026
        </p>

        {/* Card */}
        <div className="space-y-8 bg-white/5 backdrop-blur-xl p-8 rounded-2xl border border-white/10 shadow-xl">

          <section>
            <h2 className="section-title">1. Information We Collect</h2>
            <p>
              We collect personal information such as your name, email, phone number,
              and any details you provide through our forms.
            </p>
          </section>

          <section>
            <h2 className="section-title">2. How We Use Your Information</h2>
            <ul className="list-disc ml-6 space-y-2">
              <li>Respond to your inquiries</li>
              <li>Improve our services</li>
              <li>Send important updates</li>
            </ul>
          </section>

          <section>
            <h2 className="section-title">3. Data Sharing</h2>
            <p>
              We do not sell your data. We may use trusted tools like Web3Forms to process submissions.
            </p>
          </section>

          <section>
            <h2 className="section-title">4. Data Security</h2>
            <p>
              We take reasonable steps to protect your data, but no system is completely secure.
            </p>
          </section>

          <section>
            <h2 className="section-title">5. Your Rights</h2>
            <p>
              You can request access, update, or deletion of your data anytime.
            </p>
          </section>

          <section>
            <h2 className="section-title">6. Contact</h2>
            <p>
              Email us at:com <span className="text-green-400">ayushverma8605@gmail.com.com</span>
            </p>
          </section>

        </div>
      </div>

      {/* Styles */}
      <style>{`
        .section-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: white;
          margin-bottom: 8px;
        }
      `}</style>
    </div>
  );
};

export default Privacy;
import React from "react";

const Term = () => {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-300 px-6 py-20">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Terms & Conditions
        </h1>
        <p className="text-gray-400 mb-10">
          Last updated: April 2026
        </p>

        {/* Card */}
        <div className="space-y-8 bg-white/5 backdrop-blur-xl p-8 rounded-2xl border border-white/10 shadow-xl">

          <section>
            <h2 className="section-title">1. Use of Website</h2>
            <p>
              You agree to use this website responsibly and not for illegal activities.
            </p>
          </section>

          <section>
            <h2 className="section-title">2. Intellectual Property</h2>
            <p>
              All content is owned by us and cannot be reused without permission.
            </p>
          </section>

          <section>
            <h2 className="section-title">3. User Submissions</h2>
            <p>
              Information you submit must be accurate and can be used to contact you.
            </p>
          </section>

          <section>
            <h2 className="section-title">4. Liability</h2>
            <p>
              We are not responsible for damages caused by using this site.
            </p>
          </section>

          <section>
            <h2 className="section-title">5. Third-Party Services</h2>
            <p>
              We may use tools like Web3Forms and are not responsible for their policies.
            </p>
          </section>

          <section>
            <h2 className="section-title">6. Updates</h2>
            <p>
              Terms may change anytime without prior notice.
            </p>
          </section>

          <section>
            <h2 className="section-title">7. Contact</h2>
            <p>
              Email us at: <span className="text-green-400">ayushverma8605@gmail.com</span>
            </p>
          </section>

        </div>
      </div>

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

export default Term;
import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const TEAM = [
  {
    initials: "AK",
    name: "Aria Kapoor",
    role: "CEO & Co-founder",
    bio: "Former ML lead at LinkedIn. 8 years analyzing what makes resumes succeed. Stanford CS, MBA Wharton.",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80",
    badge: "Founder",
    links: { linkedin: "#", twitter: "#", email: "#" },
  },
  {
    initials: "JM",
    name: "James Mercer",
    role: "CTO & Co-founder",
    bio: "Previously built NLP systems at Google. Obsessed with making AI genuinely useful for everyday decisions. MIT EECS.",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80",
    badge: "Founder",
    links: { linkedin: "#", github: "#", email: "#" },
  },
  {
    initials: "SL",
    name: "Sofia Lee",
    role: "Head of Product",
    bio: "10 years in career-tech UX. Led product at Glassdoor and Hired.com. Believer that great design reduces anxiety.",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&q=80",
    links: { linkedin: "#", twitter: "#", email: "#" },
  },
  {
    initials: "RO",
    name: "Raj Okafor",
    role: "Head of AI Research",
    bio: "PhD in computational linguistics, Oxford. Developed our proprietary resume-scoring model trained on 50M+ outcomes.",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
    links: { linkedin: "#", github: "#", email: "#" },
  },
  {
    initials: "MC",
    name: "Maya Chen",
    role: "VP of Growth",
    bio: "Scaled two B2C SaaS products to 1M+ users. Passionate about reaching job seekers in underserved markets globally.",
    img: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&q=80",
    links: { linkedin: "#", twitter: "#", email: "#" },
  },
  {
    initials: "TN",
    name: "Tom Nakamura",
    role: "Design Lead",
    bio: "Former design director at Figma. Leads the team crafting interfaces that feel effortless and look stunning.",
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&q=80",
    links: { linkedin: "#", dribbble: "#", email: "#" },
  },
];

const VALUES = [
  { num: "01", title: "Radical Accessibility", desc: "Great career tools shouldn't cost a fortune. Our free tier is genuinely useful — not a crippled demo. We believe access to opportunity is a right, not a premium feature." },
  { num: "02", title: "Honest AI", desc: "We don't just tell you what you want to hear. Our AI gives you real feedback — the kind a good mentor would share. Flattery doesn't get you interviews; honest optimization does." },
  { num: "03", title: "Privacy by Design", desc: "Your career data is deeply personal. We never sell it, never use it to train third-party models, and give you full control to delete everything at any time." },
  { num: "04", title: "Outcomes over Metrics", desc: "We measure success by interviews booked and offers received — not by time spent in our app. We actively want you to use us less once you've landed your job." },
  { num: "05", title: "Bias-Aware Engineering", desc: "Hiring is rife with bias. Our models are regularly audited to ensure we're helping level the playing field, not amplifying existing inequalities in the job market." },
];

const TIMELINE = [
  { year: "Early 2022", event: "The idea sparks", desc: "Aria watches a qualified friend get rejected 60 times in a row. The problem isn't talent — it's presentation. She calls James. The first prototype is built over a weekend." },
  { year: "June 2022", event: "Seed round: $3.2M", desc: "Y Combinator W22 batch. First 10,000 users. Early user Priya lands a Google offer after 11 prior rejections — her story goes viral on LinkedIn." },
  { year: "March 2023", event: "1 million resumes", desc: "Hit 1M resumes created. Launched the AI cover letter feature and job-matching engine. Series A: $18M led by Andreessen Horowitz." },
  { year: "2024", event: "Global expansion", desc: "Launched in 28 languages. Partnered with 40 universities. Introduced the Career Coach AI for ongoing guidance beyond the resume." },
  { year: "Today", event: "4.2M+ careers and counting", desc: "Over 4.2 million resumes created across 140+ countries. Consistently rated #1 AI resume tool by G2, Trustpilot, and Product Hunt." },
];

const BACKERS = ["Y Combinator", "a16z", "Sequoia", "First Round", "Khosla Ventures"];
const PRESS = ["TechCrunch", "Forbes", "Wired", "Fast Company", "The Verge"];

/* ---------- small reusable pieces ---------- */

function SectionLabel({ children, light = false }) {
  return (
    <p
      className={`text-xs uppercase tracking-widest font-semibold mb-3 ${
        light ? "text-emerald-400" : "text-blue-600"
      }`}
    >
      {children}
    </p>
  );
}

function TeamCard({ member, delay = 0 }) {
  return (
    <div
      className="reveal bg-white rounded-2xl overflow-hidden border border-gray-100 hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 relative group"
      style={{ transitionDelay: `${delay}ms` }}
    >
      {member.badge && (
        <span className="absolute top-3 right-3 z-10 bg-blue-600 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
          {member.badge}
        </span>
      )}

      {/* Photo */}
      <div className="relative h-60 overflow-hidden bg-gray-100">
        <img
          src={member.img}
          alt={member.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      {/* Body */}
      <div className="p-5">
        <h3 className="font-bold text-lg text-gray-900 tracking-tight">{member.name}</h3>
        <p className="text-blue-600 text-xs font-semibold uppercase tracking-wider mt-0.5">
          {member.role}
        </p>
        <p className="text-gray-500 text-sm leading-relaxed mt-3 font-light">{member.bio}</p>

        {/* Social links */}
        <div className="flex gap-2 mt-4">
          {member.links.linkedin && (
            <a href={member.links.linkedin} className="w-8 h-8 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-xs font-semibold text-gray-500 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all">
              in
            </a>
          )}
          {member.links.twitter && (
            <a href={member.links.twitter} className="w-8 h-8 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-xs font-semibold text-gray-500 hover:bg-sky-500 hover:text-white hover:border-sky-500 transition-all">
              tw
            </a>
          )}
          {member.links.github && (
            <a href={member.links.github} className="w-8 h-8 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-xs font-semibold text-gray-500 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all">
              gh
            </a>
          )}
          {member.links.dribbble && (
            <a href={member.links.dribbble} className="w-8 h-8 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-xs font-semibold text-gray-500 hover:bg-pink-500 hover:text-white hover:border-pink-500 transition-all">
              dr
            </a>
          )}
          {member.links.email && (
            <a href={`mailto:${member.links.email}`} className="w-8 h-8 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center text-xs font-semibold text-gray-500 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all">
              ✉
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- main component ---------- */

const About = () => {
  const timelineRef = useRef(null);

  /* Reveal on scroll */
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("visible")),
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  /* Timeline items activate as they scroll into view */
  useEffect(() => {
    const items = document.querySelectorAll(".tl-item");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("tl-active");
      }),
      { threshold: 0.4 }
    );
    items.forEach((i) => obs.observe(i));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      {/* ── Reveal + Timeline CSS injected once ── */}
      <style>{`
        .reveal { opacity: 0; transform: translateY(28px); transition: opacity 0.7s cubic-bezier(.16,1,.3,1), transform 0.7s cubic-bezier(.16,1,.3,1); }
        .reveal.visible { opacity: 1; transform: none; }
        .reveal-d1 { transition-delay: 0.1s; }
        .reveal-d2 { transition-delay: 0.2s; }
        .reveal-d3 { transition-delay: 0.3s; }

        .tl-item { opacity: 0.35; transition: opacity 0.5s; }
        .tl-item.tl-active { opacity: 1; }
        .tl-item.tl-active .tl-dot { background: #2563eb; transform: translateX(-5px) scale(1.5); }

        .tl-dot { position:absolute; left:-2.75rem; top:0.25rem; width:10px; height:10px; border-radius:50%; background:#9ca3af; border:2px solid #f8f7f3; transition: background 0.4s, transform 0.4s; }

        .hero-word { display:inline-block; opacity:0; transform:translateY(110%); animation: slideUp 0.75s cubic-bezier(.16,1,.3,1) forwards; }
        @keyframes slideUp { to { opacity:1; transform:none; } }

        .stat-in { opacity:0; animation: fadeUp 0.6s forwards; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
      `}</style>

      <div className="bg-[#f8f7f3] text-gray-900 overflow-x-hidden">

        {/* ── HERO ── */}
        <section className="min-h-screen flex flex-col justify-center px-6 md:px-16 pt-28 pb-16 relative overflow-hidden">
          {/* faint bg word */}
          <span className="pointer-events-none select-none absolute right-0 top-1/2 -translate-y-1/2 text-[18vw] font-black text-black/[0.03] leading-none hidden md:block">AI</span>

          <p className="hero-word text-xs uppercase tracking-widest text-blue-600 font-semibold mb-5" style={{ animationDelay: "0.1s" }}>
            About resume.ai
          </p>

          <h1 className="text-4xl md:text-[5.5rem] font-extrabold leading-[0.95] tracking-tight mb-6 overflow-hidden">
            <span className="block overflow-hidden"><span className="hero-word" style={{ animationDelay: "0.25s" }}>We believe</span></span>
            <span className="block overflow-hidden"><span className="hero-word" style={{ animationDelay: "0.4s" }}>every career{" "}<span className="text-blue-600">deserves</span></span></span>
            <span className="block overflow-hidden"><span className="hero-word" style={{ animationDelay: "0.55s" }}>a great start.</span></span>
          </h1>

          <p className="stat-in max-w-lg text-gray-500 text-lg leading-relaxed font-light" style={{ animationDelay: "0.85s" }}>
            resume.ai uses cutting-edge AI to help millions of job seekers craft resumes that actually get noticed — because opportunity shouldn't depend on who you know.
          </p>

          <div className="flex flex-wrap gap-10 mt-10">
            {[
              { num: "4.2M+", label: "Resumes created" },
              { num: "87%", label: "Interview rate" },
              { num: "140+", label: "Countries served" },
              { num: "2022", label: "Founded" },
            ].map((s, i) => (
              <div key={s.label} className="stat-in" style={{ animationDelay: `${1 + i * 0.1}s` }}>
                <div className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900">{s.num}</div>
                <div className="text-xs text-gray-400 mt-1 uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="stat-in flex items-center gap-3 text-[11px] uppercase tracking-widest text-gray-400 mt-14" style={{ animationDelay: "1.3s" }}>
            <span className="block w-10 h-px bg-gray-300" />
            Scroll to explore
          </div>
        </section>

        {/* ── MISSION ── */}
        <section className="px-4 md:px-12 mb-4" id="mission">
          <div className="reveal bg-gray-900 text-white rounded-3xl p-10 md:p-16 relative overflow-hidden">
            {/* glow */}
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-blue-600/10" />

            <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center relative z-10">
              <div>
                <SectionLabel light>Our mission</SectionLabel>
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight text-white mb-6">
                  Democratizing access to great careers.
                </h2>
                <p className="text-gray-400 leading-relaxed font-light">
                  The hiring process is broken. Talented people get overlooked because they don't know how to present themselves — not because they lack ability. We're fixing that with AI that understands what recruiters actually look for.
                </p>
                <p className="text-gray-400 leading-relaxed font-light mt-4">
                  From fresh graduates to seasoned executives, resume.ai gives everyone the same advantage that used to cost hundreds of dollars in professional consulting fees.
                </p>
              </div>
              <div>
                <blockquote className="border-l-2 border-blue-500 pl-6 text-xl md:text-2xl font-semibold text-white leading-snug">
                  "The best talent is everywhere. The opportunity to showcase it shouldn't be limited to the privileged few."
                </blockquote>
                <p className="text-gray-500 text-sm mt-4 font-light">— Aria Kapoor, CEO & Co-founder</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── TEAM ── */}
        <section className="px-6 md:px-16 py-20" id="team">
          <div className="reveal mb-10">
            <SectionLabel>The team</SectionLabel>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
              Built by people who've been there.
            </h2>
            <p className="text-gray-400 text-base mt-3 font-light max-w-lg">
              Our team combines deep AI expertise with personal experience navigating competitive job markets.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TEAM.map((m, i) => (
              <TeamCard key={m.name} member={m} delay={i % 3 * 100} />
            ))}
          </div>
        </section>

        {/* ── VALUES ── */}
        <section className="px-4 md:px-12 mb-4" id="values">
          <div className="reveal bg-[#f0efe9] rounded-3xl p-10 md:p-16">
            <div className="grid md:grid-cols-[1fr_2fr] gap-12 md:gap-20 items-start">
              <div className="md:sticky md:top-24">
                <SectionLabel>What we stand for</SectionLabel>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                  Our values aren't on a wall — they're in the product.
                </h2>
              </div>

              <div className="divide-y divide-gray-200">
                {VALUES.map((v) => (
                  <div key={v.num} className="py-6 grid grid-cols-[2rem_1fr] gap-4 items-start">
                    <span className="text-xs font-bold text-gray-400 pt-0.5">{v.num}</span>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">{v.title}</h3>
                      <p className="text-gray-500 text-sm leading-relaxed font-light">{v.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── TIMELINE ── */}
        <section className="px-6 md:px-16 py-20" id="story" ref={timelineRef}>
          <div className="reveal mb-12">
            <SectionLabel>Our journey</SectionLabel>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
              From a weekend project<br className="hidden md:block" /> to millions of careers.
            </h2>
          </div>

          <div className="relative pl-10 border-l border-gray-200">
            {TIMELINE.map((item, i) => (
              <div key={item.year} className={`tl-item relative pb-10 ${i === 0 ? "tl-active" : ""}`}>
                <span className="tl-dot" />
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 mb-1">{item.year}</p>
                <h3 className="text-xl md:text-2xl font-extrabold tracking-tight text-gray-900 mb-2">{item.event}</h3>
                <p className="text-gray-500 text-sm leading-relaxed font-light max-w-xl">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── BACKERS / PRESS ── */}
        <section className="px-6 md:px-16 pb-16 reveal">
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-4">Backed by</p>
          <div className="flex flex-wrap gap-6 items-center pb-6 border-b border-gray-200">
            {BACKERS.map((b) => (
              <span key={b} className="font-extrabold text-xl text-gray-200 hover:text-gray-700 tracking-tight transition-colors duration-200 cursor-default">{b}</span>
            ))}
          </div>
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mt-6 mb-4">As seen in</p>
          <div className="flex flex-wrap gap-6 items-center">
            {PRESS.map((p) => (
              <span key={p} className="font-extrabold text-xl text-gray-200 hover:text-gray-700 tracking-tight transition-colors duration-200 cursor-default">{p}</span>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="px-4 md:px-12 mb-16">
          <div className="reveal bg-blue-600 text-white rounded-3xl p-10 md:p-16 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                Ready to write your next chapter?
              </h2>
              <p className="text-blue-200 mt-2 font-light">
                Join 4.2 million people who've already leveled up their careers with resume.ai.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                to="/app"
                className="bg-white text-blue-600 px-6 py-3 rounded-full font-semibold text-sm hover:bg-gray-900 hover:text-white transition-all duration-200 text-center"
              >
                Build my resume free
              </Link>
              <Link
                to="/how-it-works"
                className="border border-white/40 text-white px-6 py-3 rounded-full font-semibold text-sm hover:bg-white/10 transition-all duration-200 text-center"
              >
                See how it works
              </Link>
            </div>
          </div>
        </section>

      </div>
    </>
  );
};

export default About;
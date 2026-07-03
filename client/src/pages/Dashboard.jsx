import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  FilePenLineIcon, PlusIcon, UploadCloudIcon, X, Pencil, Trash2,
  FileText, Clock, Sparkles, Home, ChevronRight, Download, Image,
  Globe, QrCode, Palette, Layout, Layers, FileImage, Wand2,
  ArrowRight, Star, Zap, Shield, MoreHorizontal, BarChart2,
} from "lucide-react";
import { dummyResumeData } from "../assets/assets";
import { useNavigate, useLocation, Link } from "react-router-dom";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const generateId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const sanitizeResumes = (list) =>
  list.map((r) => ({
    ...r,
    id: r.id && String(r.id) !== "undefined" ? r.id : generateId(),
    createdAt: r.createdAt || new Date().toISOString(),
  }));

const CARD_COLORS = [
  { bg: "#EEF2FF", accent: "#6366F1", label: "indigo" },
  { bg: "#FDF2F8", accent: "#EC4899", label: "pink" },
  { bg: "#ECFDF5", accent: "#10B981", label: "emerald" },
  { bg: "#FFF7ED", accent: "#F97316", label: "orange" },
  { bg: "#EFF6FF", accent: "#3B82F6", label: "blue" },
  { bg: "#F5F3FF", accent: "#8B5CF6", label: "violet" },
];

const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// ─── Resume Scorer ────────────────────────────────────────────────────────────
// Call this with the resume data object (from localStorage) to get a score 0-100
const scoreResume = (resumeData) => {
  if (!resumeData) return { score: 0, tips: ["Open a resume to score it"] };
  const tips = [];
  let score = 0;

  const info = resumeData.personal_info || {};
  // Personal info (20pts)
  if (info.name) score += 5; else tips.push("Add your name");
  if (info.email) score += 5; else tips.push("Add email");
  if (info.phone) score += 3; else tips.push("Add phone");
  if (info.location) score += 2; else tips.push("Add location");
  if (info.linkedin) score += 3; else tips.push("Add LinkedIn");
  if (info.website) score += 2; else tips.push("Add portfolio/website");

  // Summary (15pts)
  const summary = resumeData.professional_summary || "";
  if (summary.length >= 200) score += 15;
  else if (summary.length >= 80) { score += 8; tips.push("Expand summary to 200+ characters"); }
  else tips.push("Add a professional summary (200+ chars)");

  // Experience (25pts)
  const exps = resumeData.experience || [];
  if (exps.length >= 2) score += 15;
  else if (exps.length === 1) { score += 8; tips.push("Add more experience entries"); }
  else tips.push("Add work experience");
  const hasAchievements = exps.some(e => (e.achievements || []).filter(Boolean).length > 0);
  if (hasAchievements) score += 10; else if (exps.length > 0) tips.push("Add bullet achievements to experience");

  // Education (15pts)
  const edus = resumeData.education || [];
  if (edus.length > 0) score += 15; else tips.push("Add education");

  // Projects (10pts)
  const projs = resumeData.projects || [];
  if (projs.length >= 2) score += 10;
  else if (projs.length === 1) { score += 5; tips.push("Add more projects"); }
  else tips.push("Add at least 2 projects");

  // Skills (15pts)
  const skills = resumeData.skills || [];
  if (skills.length >= 8) score += 15;
  else if (skills.length >= 4) { score += 8; tips.push("Add more skills (aim for 8+)"); }
  else tips.push("Add skills (aim for 8+)");

  return { score: Math.min(score, 100), tips: tips.slice(0, 3) };
};

// ─── Extra Tools Config ───────────────────────────────────────────────────────

const EXTRA_TOOLS = [
  {
    id: "banner",
    icon: Layout,
    label: "Banner Designer",
    desc: "Create stunning social media & LinkedIn banners",
    color: "#6366F1",
    bg: "#EEF2FF",
    badge: "New",
    path: "/app/tools/banner",
  },
  {
    id: "portfolio",
    icon: Globe,
    label: "Portfolio Builder",
    desc: "Generate a live portfolio website from your resume",
    color: "#10B981",
    bg: "#ECFDF5",
    badge: "Popular",
    path: "/app/tools/portfolio",
  },
  {
    id: "img2pdf",
    icon: FileImage,
    label: "Image → PDF",
    desc: "Convert images to a polished PDF in one click",
    color: "#F97316",
    bg: "#FFF7ED",
    path: "/app/tools/img2pdf",
  },
  {
    id: "qrcode",
    icon: QrCode,
    label: "QR Code Generator",
    desc: "Create QR codes for your resume, portfolio or LinkedIn",
    color: "#3B82F6",
    bg: "#EFF6FF",
    path: "/app/tools/qrcode",
  },
  {
    id: "palette",
    icon: Palette,
    label: "Color Palette",
    desc: "Generate beautiful palettes for your brand or resume",
    color: "#EC4899",
    bg: "#FDF2F8",
    path: "/app/tools/palette",
  },
  {
    id: "coverletterAI",
    icon: Wand2,
    label: "AI Cover Letter",
    desc: "Generate a tailored cover letter in 30 seconds",
    color: "#8B5CF6",
    bg: "#F5F3FF",
    badge: "AI",
    path: "/app/tools/cover-letter",
  },
  {
    id: "linkedin",
    icon: Layers,
    label: "LinkedIn Optimizer",
    desc: "Optimize your LinkedIn headline and summary with AI",
    color: "#0EA5E9",
    bg: "#F0F9FF",
    badge: "AI",
    path: "/app/tools/linkedin",
  },
  {
    id: "photoeditor",
    icon: Image,
    label: "Profile Photo Editor",
    desc: "Remove background, add frames & polish your photo",
    color: "#14B8A6",
    bg: "#F0FDFA",
    path: "/app/tools/photo",
  },
];

// ─── Modal ────────────────────────────────────────────────────────────────────

const Modal = ({ children, onClose, title }) => {
  useEffect(() => {
    const fn = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose]);

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 px-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
        style={{ animation: "modalIn 0.18s ease-out both" }}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition p-1 rounded-lg hover:bg-gray-100">
          <X className="w-4 h-4" />
        </button>
        {title && <h2 className="text-lg font-semibold text-gray-800 mb-5">{title}</h2>}
        {children}
      </div>
      <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
    </div>
  );
};

// ─── ResumeCard ───────────────────────────────────────────────────────────────

const ResumeCard = ({ resume, index, onEdit, onDelete, onClick, onScore }) => {
  const color = CARD_COLORS[index % CARD_COLORS.length];
  const isLong = (resume.title?.length ?? 0) > 22;

  return (
    <button
      onClick={onClick}
      className="relative group rounded-2xl border border-gray-100 p-5 text-left flex flex-col gap-3 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      style={{ backgroundColor: color.bg }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: color.accent + "22" }}>
        <FileText className="w-5 h-5" style={{ color: color.accent }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-gray-800 leading-snug ${isLong ? "text-xs line-clamp-2" : "text-sm line-clamp-1"}`}>
          {resume.title || "Untitled"}
        </p>
        {resume.createdAt && (
          <p className="text-[11px] text-gray-400 mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" />{formatDate(resume.createdAt)}
          </p>
        )}
      </div>
      <div className="text-[11px] font-medium px-2 py-0.5 rounded-full self-start"
        style={{ backgroundColor: color.accent + "18", color: color.accent }}>
        Open →
      </div>
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        <button onClick={(e) => { e.stopPropagation(); onScore(); }}
          className="p-1.5 rounded-lg bg-white/80 backdrop-blur-sm shadow-sm border border-gray-100 hover:bg-white transition" title="Score resume">
          <BarChart2 size={12} className="text-indigo-500" />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="p-1.5 rounded-lg bg-white/80 backdrop-blur-sm shadow-sm border border-gray-100 hover:bg-white transition" title="Rename">
          <Pencil size={12} className="text-gray-600" />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1.5 rounded-lg bg-white/80 backdrop-blur-sm shadow-sm border border-gray-100 hover:bg-red-50 hover:border-red-100 transition" title="Delete">
          <Trash2 size={12} className="text-red-400" />
        </button>
      </div>
    </button>
  );
};

// ─── ToolCard ─────────────────────────────────────────────────────────────────

const ToolCard = ({ tool }) => {
  const navigate = useNavigate();
  const Icon = tool.icon;

  return (
    <button
      onClick={() => navigate(tool.path)}
      className="group relative rounded-2xl border border-gray-100 p-5 text-left flex flex-col gap-3 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 hover:border-transparent focus:outline-none"
      style={{ backgroundColor: tool.bg }}
    >
      {tool.badge && (
        <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: tool.color + "20", color: tool.color }}>
          {tool.badge}
        </span>
      )}
      <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-200"
        style={{ backgroundColor: tool.color + "20" }}>
        <Icon className="w-5 h-5" style={{ color: tool.color }} />
      </div>
      <div>
        <p className="font-semibold text-gray-800 text-sm">{tool.label}</p>
        <p className="text-[12px] text-gray-500 mt-0.5 leading-relaxed">{tool.desc}</p>
      </div>
      <div className="flex items-center gap-1 text-[11px] font-medium mt-auto"
        style={{ color: tool.color }}>
        Open tool <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1 duration-200" />
      </div>
    </button>
  );
};

// ─── PDF Export ───────────────────────────────────────────────────────────────
// Properly captures the resume preview with its exact theme & colors

const exportResumeAsPDF = async (resumeId, resumeTitle, showToast) => {
  // If resumeId is null, try to find any open preview
  const previewEl =
    document.querySelector("#resume-preview") ||
    document.querySelector(".print-area") ||
    document.querySelector("[data-resume-preview]") ||
    document.querySelector(".resume-preview");

  if (!previewEl) {
    showToast("⚠️ Open a resume in the builder first, then click Export PDF");
    return;
  }

  showToast("Preparing PDF…");

  const loadScript = (src) =>
    new Promise((res, rej) => {
      if (document.querySelector(`script[src="${src}"]`)) return res();
      const s = document.createElement("script");
      s.src = src;
      s.onload = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });

  try {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");

    const canvas = await window.html2canvas(previewEl, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      // Ensure full height is captured
      windowWidth: previewEl.scrollWidth,
      windowHeight: previewEl.scrollHeight,
    });

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgRatio = canvas.width / canvas.height;
    const scaledH = pageW / imgRatio;
    const imgData = canvas.toDataURL("image/jpeg", 0.98);

    if (scaledH <= pageH) {
      // Single page
      pdf.addImage(imgData, "JPEG", 0, 0, pageW, scaledH);
    } else {
      // Multi-page: slice the canvas
      const pxPerMm = canvas.width / pageW;
      const pageHeightPx = pageH * pxPerMm;
      let yPx = 0;
      let pageNum = 0;

      while (yPx < canvas.height) {
        if (pageNum > 0) pdf.addPage();
        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = Math.min(pageHeightPx, canvas.height - yPx);
        const ctx = sliceCanvas.getContext("2d");
        ctx.drawImage(canvas, 0, yPx, canvas.width, sliceCanvas.height, 0, 0, canvas.width, sliceCanvas.height);
        const sliceData = sliceCanvas.toDataURL("image/jpeg", 0.98);
        const sliceH = sliceCanvas.height / pxPerMm;
        pdf.addImage(sliceData, "JPEG", 0, 0, pageW, sliceH);
        yPx += pageHeightPx;
        pageNum++;
      }
    }

    pdf.save(`${resumeTitle || "resume"}.pdf`);
    showToast("✓ PDF downloaded with your exact theme & colors!");
  } catch (err) {
    console.error(err);
    showToast("Export failed — please try again");
  }
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

const Dashboard = () => {
  const [allResumes, setAllResumes] = useState([]);
  const [showCreate,  setShowCreate]  = useState(false);
  const [showUpload,  setShowUpload]  = useState(false);
  const [showEdit,    setShowEdit]    = useState(false);
  const [title,       setTitle]       = useState("");
  const [file,        setFile]        = useState(null);
  const [editId,      setEditId]      = useState(null);
  const [editTitle,   setEditTitle]   = useState("");
  const [toast,       setToast]       = useState(null);
  const [scoreToast,  setScoreToast]  = useState(null);
  const [dragOver,    setDragOver]    = useState(false);
  const [activeTab,   setActiveTab]   = useState("resumes");

  const navigate = useNavigate();

  // ── Load ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const stored = localStorage.getItem("resumes");
      const raw = stored ? JSON.parse(stored) : dummyResumeData ?? [];
      setAllResumes(sanitizeResumes(Array.isArray(raw) ? raw : []));
    } catch {
      setAllResumes(sanitizeResumes(dummyResumeData ?? []));
    }
  }, []);

  // ── Persist ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (allResumes.length > 0 || localStorage.getItem("resumes")) {
      localStorage.setItem("resumes", JSON.stringify(allResumes));
    }
  }, [allResumes]);

  // ── Toast ─────────────────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }, []);

  // ── Resume Score Toast ────────────────────────────────────────────────────
  const showResumeScore = useCallback((resume) => {
    // Try to get full resume data from localStorage
    const resumeData = (() => {
      try {
        const saved = localStorage.getItem(`resume_v2_${resume.id}`);
        if (saved) return JSON.parse(saved);
        // fallback: try old key
        const saved2 = localStorage.getItem(`resume_${resume.id}`);
        if (saved2) return JSON.parse(saved2);
      } catch {}
      return null;
    })();

    const { score, tips } = scoreResume(resumeData);
    setScoreToast({ title: resume.title, score, tips });
    setTimeout(() => setScoreToast(null), 6000);
  }, []);

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const createResume = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const newResume = { id: generateId(), title: trimmed, createdAt: new Date().toISOString() };
    setAllResumes((prev) => [...prev, newResume]);
    showToast("Resume created ✓");
    setShowCreate(false);
    setTitle("");
    navigate(`/app/builder/${newResume.id}`);
  };

  const handleFileDrop = (f) => { if (f) setFile(f); };

  const uploadResume = (e) => {
    e.preventDefault();
    if (!file) return;
    const name = file.name.replace(/\.[^/.]+$/, "");
    const newResume = { id: generateId(), title: name, createdAt: new Date().toISOString() };
    setAllResumes((prev) => [...prev, newResume]);
    showToast("Resume uploaded ✓");
    setShowUpload(false);
    setFile(null);
    navigate(`/app/builder/${newResume.id}`);
  };

  const deleteResume = (id) => {
    if (!window.confirm("Delete this resume? This cannot be undone.")) return;
    setAllResumes((prev) => prev.filter((r) => r.id !== id));
    localStorage.removeItem(`resume_v2_${id}`);
    localStorage.removeItem(`resume_${id}`);
    showToast("Resume deleted");
  };

  const openEdit = (resume) => { setEditId(resume.id); setEditTitle(resume.title); setShowEdit(true); };

  const saveEdit = (e) => {
    e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    setAllResumes((prev) => prev.map((r) => (r.id === editId ? { ...r, title: trimmed } : r)));
    setShowEdit(false);
    showToast("Renamed ✓");
  };

  const openResume = (id) => {
    if (!id || String(id) === "undefined") { showToast("Invalid resume — please create a new one."); return; }
    navigate(`/app/builder/${id}`);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @keyframes modalIn{from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes fadeUp{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
        @keyframes slideIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scoreIn{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}
        .tool-card-anim{animation:slideIn 0.35s ease-out both}
      `}</style>

      {/* ── Sub-header with Breadcrumb ── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4 flex-wrap">
          <nav className="flex items-center gap-1.5 text-sm">
            <Link to="/" className="flex items-center gap-1 text-gray-400 hover:text-indigo-600 transition-colors">
              <Home className="w-3.5 h-3.5" /><span>Home</span>
            </Link>
            <ChevronRight className="w-3 h-3 text-gray-300" />
            <span className="text-gray-800 font-semibold">Dashboard</span>
            {activeTab === "tools" && (
              <>
                <ChevronRight className="w-3 h-3 text-gray-300" />
                <span className="text-indigo-600 font-semibold">Tools</span>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => exportResumeAsPDF(null, "my-resume", showToast)}
              className="flex items-center gap-2 px-3.5 py-2 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 rounded-xl text-xs font-semibold transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm transition-all hover:shadow-md"
            >
              <PlusIcon className="w-4 h-4" />
              New Resume
            </button>
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-200 hover:border-indigo-300 text-gray-700 hover:text-indigo-600 rounded-xl text-sm font-medium shadow-sm transition-all"
            >
              <UploadCloudIcon className="w-4 h-4" />
              Upload
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-8">

        {/* ── Welcome banner ── */}
        <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 mb-8 flex items-center justify-between gap-4 flex-wrap overflow-hidden relative">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: "radial-gradient(circle at 80% 50%, white 1px, transparent 1px)",
            backgroundSize: "24px 24px"
          }} />
          <div className="relative">
            <p className="text-indigo-200 text-xs font-semibold uppercase tracking-widest mb-1">Welcome back 👋</p>
            <h1 className="text-white text-2xl font-bold tracking-tight">Your Creative Workspace</h1>
            <p className="text-indigo-200 text-sm mt-1">
              {allResumes.length} resume{allResumes.length !== 1 ? "s" : ""} · Build, export &amp; design — all in one place
            </p>
          </div>
          <div className="flex gap-3 relative flex-wrap">
            {[{ icon: Zap, label: "AI-Powered" }, { icon: Shield, label: "Private" }, { icon: Star, label: "Free" }].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm rounded-xl px-3 py-1.5">
                <Icon className="w-3.5 h-3.5 text-white" />
                <span className="text-white text-xs font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit mb-7">
          {[
            { key: "resumes", label: "My Resumes", icon: FileText },
            { key: "tools", label: "Tools & Features", icon: Wand2 },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === key
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>

        {/* ── RESUMES TAB ── */}
        {activeTab === "resumes" && (
          <>
            {allResumes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
                  <FilePenLineIcon className="w-8 h-8 text-indigo-300" />
                </div>
                <p className="text-base font-semibold text-gray-700 mb-1">No resumes yet</p>
                <p className="text-sm text-gray-400 mb-6">Create a new resume or upload an existing one to get started.</p>
                <button
                  onClick={() => setShowCreate(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm transition"
                >
                  <PlusIcon className="w-4 h-4" /> Create my first resume
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {allResumes.map((resume, index) => (
                  <ResumeCard
                    key={resume.id}
                    resume={resume}
                    index={index}
                    onClick={() => openResume(resume.id)}
                    onEdit={() => openEdit(resume)}
                    onDelete={() => deleteResume(resume.id)}
                    onScore={() => showResumeScore(resume)}
                  />
                ))}
                <button
                  onClick={() => setShowCreate(true)}
                  className="rounded-2xl border-2 border-dashed border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/40 p-5 flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-indigo-500 transition-all duration-200 min-h-[140px]"
                >
                  <PlusIcon className="w-6 h-6" />
                  <span className="text-xs font-medium">New Resume</span>
                </button>
              </div>
            )}

            {/* ── PDF Export Info Box ── */}
            <div className="mt-10 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="font-semibold text-emerald-900 text-sm">Export PDF with your exact theme &amp; colors</p>
                <p className="text-emerald-700 text-xs mt-0.5 leading-relaxed">
                  Open any resume in the builder, style it with your preferred template, then click <strong>Export PDF</strong> in the top bar.
                  The PDF captures the exact colors, fonts, and layout from your live preview — not a generic export.
                </p>
              </div>
            </div>
          </>
        )}

        {/* ── TOOLS TAB ── */}
        {activeTab === "tools" && (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900 tracking-tight">Tools &amp; Features</h2>
              <p className="text-sm text-gray-500 mt-0.5">Everything you need to build your professional presence</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {EXTRA_TOOLS.map((tool, i) => (
                <div key={tool.id} className="tool-card-anim" style={{ animationDelay: `${i * 0.05}s` }}>
                  <ToolCard tool={tool} />
                </div>
              ))}
            </div>

            {/* Image to PDF inline mini-tool */}
            <div className="mt-8 rounded-2xl border border-orange-100 bg-orange-50 p-6">
              <div className="flex items-center gap-2 mb-3">
                <FileImage className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold text-gray-900 text-base">Quick Image → PDF Converter</h3>
                <span className="text-[10px] bg-orange-100 text-orange-600 font-bold px-2 py-0.5 rounded-full">Built-in</span>
              </div>
              <p className="text-xs text-gray-500 mb-4">Select one or more images and download them as a single PDF instantly.</p>
              <QuickImgToPdf showToast={showToast} />
            </div>

            {/* QR Code inline mini-tool */}
            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <div className="flex items-center gap-2 mb-3">
                <QrCode className="w-5 h-5 text-blue-500" />
                <h3 className="font-bold text-gray-900 text-base">Quick QR Code Generator</h3>
                <span className="text-[10px] bg-blue-100 text-blue-600 font-bold px-2 py-0.5 rounded-full">Built-in</span>
              </div>
              <p className="text-xs text-gray-500 mb-4">Generate a QR code for any URL — your portfolio, LinkedIn, or resume link.</p>
              <QuickQRCode />
            </div>

            {/* Color Palette inline mini-tool */}
            <div className="mt-4 rounded-2xl border border-pink-100 bg-pink-50 p-6">
              <div className="flex items-center gap-2 mb-3">
                <Palette className="w-5 h-5 text-pink-500" />
                <h3 className="font-bold text-gray-900 text-base">Color Palette Generator</h3>
                <span className="text-[10px] bg-pink-100 text-pink-600 font-bold px-2 py-0.5 rounded-full">Built-in</span>
              </div>
              <p className="text-xs text-gray-500 mb-4">Pick a base color and get a professional 5-shade palette for your resume or brand.</p>
              <QuickPalette />
            </div>
          </>
        )}
      </div>

      {/* ── Modals ── */}

      {showCreate && (
        <Modal onClose={() => { setShowCreate(false); setTitle(""); }} title="Create a new resume">
          <form onSubmit={createResume} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 block mb-1.5">Resume title <span className="text-red-400">*</span></label>
              <input
                autoFocus value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Frontend Developer Resume"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              />
            </div>
            <button type="submit" disabled={!title.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
              Create &amp; open editor →
            </button>
          </form>
        </Modal>
      )}

      {showUpload && (
        <Modal onClose={() => { setShowUpload(false); setFile(null); }} title="Upload an existing resume">
          <form onSubmit={uploadResume} className="flex flex-col gap-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileDrop(e.dataTransfer.files[0]); }}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                dragOver ? "border-indigo-400 bg-indigo-50" : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
              }`}
              onClick={() => document.getElementById("file-upload-input").click()}
            >
              <UploadCloudIcon className={`w-8 h-8 mx-auto mb-2 ${file ? "text-indigo-500" : "text-gray-300"}`} />
              {file ? (
                <p className="text-sm font-medium text-indigo-600">{file.name}</p>
              ) : (
                <>
                  <p className="text-sm text-gray-500">Drag &amp; drop or <span className="text-indigo-500 font-medium">browse</span></p>
                  <p className="text-xs text-gray-400 mt-1">PDF, DOCX supported</p>
                </>
              )}
              <input id="file-upload-input" type="file" accept=".pdf,.docx,.doc" className="hidden"
                onChange={(e) => handleFileDrop(e.target.files[0])} />
            </div>
            {file && (
              <button type="button" onClick={() => setFile(null)}
                className="text-xs text-gray-400 hover:text-red-400 self-center transition">Remove file</button>
            )}
            <button type="submit" disabled={!file}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
              Upload &amp; open editor →
            </button>
          </form>
        </Modal>
      )}

      {showEdit && (
        <Modal onClose={() => setShowEdit(false)} title="Rename resume">
          <form onSubmit={saveEdit} className="flex flex-col gap-4">
            <input autoFocus value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition" />
            <button type="submit" disabled={!editTitle.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
              Save changes
            </button>
          </form>
        </Modal>
      )}

      {/* ── Regular Toast ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2"
          style={{ animation: "fadeUp 0.2s ease-out both", transform: "translateX(-50%)" }}>
          {toast}
        </div>
      )}

      {/* ── Resume Score Toast ── */}
      {scoreToast && (
        <div
          className="fixed bottom-6 right-6 z-50 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 w-72"
          style={{ animation: "scoreIn 0.25s ease-out both" }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-indigo-500" />
              <p className="text-sm font-semibold text-gray-800 truncate max-w-[140px]">{scoreToast.title}</p>
            </div>
            <button onClick={() => setScoreToast(null)} className="text-gray-300 hover:text-gray-500 transition">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Score ring */}
          <div className="flex items-center gap-4 mb-3">
            <div className="relative w-16 h-16 shrink-0">
              <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F3F4F6" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.9" fill="none"
                  stroke={scoreToast.score >= 70 ? "#10B981" : scoreToast.score >= 40 ? "#F59E0B" : "#F87171"}
                  strokeWidth="3"
                  strokeDasharray={`${scoreToast.score} 100`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-gray-800">{scoreToast.score}</span>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-0.5">Resume Score</p>
              <p className={`text-xs font-bold ${scoreToast.score >= 70 ? "text-emerald-600" : scoreToast.score >= 40 ? "text-amber-500" : "text-red-400"}`}>
                {scoreToast.score >= 70 ? "Great shape!" : scoreToast.score >= 40 ? "Needs work" : "Needs attention"}
              </p>
            </div>
          </div>

          {/* Tips */}
          {scoreToast.tips.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Quick wins</p>
              {scoreToast.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                  <span className="text-amber-400 mt-0.5">→</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          )}
          {scoreToast.tips.length === 0 && (
            <p className="text-xs text-emerald-600 font-medium">✓ Resume looks complete!</p>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Inline Mini-Tools ────────────────────────────────────────────────────────

function QuickImgToPdf({ showToast }) {
  const [imgs, setImgs] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFiles = (files) => {
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const readers = arr.map(
      (f) =>
        new Promise((res) => {
          const r = new FileReader();
          r.onload = (e) => res({ name: f.name, src: e.target.result });
          r.readAsDataURL(f);
        })
    );
    Promise.all(readers).then((results) => setImgs((prev) => [...prev, ...results]));
  };

  const convert = async () => {
    if (!imgs.length) return;
    setLoading(true);
    showToast("Building PDF…");

    const loadScript = (src) =>
      new Promise((res) => {
        if (document.querySelector(`script[src="${src}"]`)) return res();
        const s = document.createElement("script");
        s.src = src; s.onload = res;
        document.head.appendChild(s);
      });

    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < imgs.length; i++) {
      if (i > 0) pdf.addPage();
      await new Promise((resolve) => {
        const image = new window.Image();
        image.onload = () => {
          const ratio = Math.min(pw / image.width, ph / image.height);
          const w = image.width * ratio;
          const h = image.height * ratio;
          const x = (pw - w) / 2;
          const y = (ph - h) / 2;
          pdf.addImage(imgs[i].src, "JPEG", x, y, w, h);
          resolve();
        };
        image.src = imgs[i].src;
      });
    }

    pdf.save("images-export.pdf");
    setLoading(false);
    showToast("✓ PDF downloaded!");
  };

  return (
    <div className="flex flex-col gap-3">
      <label
        className="border-2 border-dashed border-orange-200 hover:border-orange-400 rounded-xl p-4 text-center cursor-pointer transition-all"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
      >
        <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        <Image className="w-6 h-6 text-orange-300 mx-auto mb-1" />
        <p className="text-xs text-gray-500">Click or drag images here</p>
      </label>
      {imgs.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {imgs.map((img, i) => (
            <div key={i} className="relative">
              <img src={img.src} alt="" className="w-14 h-14 rounded-lg object-cover border border-orange-100" />
              <button onClick={() => setImgs((p) => p.filter((_, j) => j !== i))}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-400 text-white rounded-full text-[9px] flex items-center justify-center">✕</button>
            </div>
          ))}
        </div>
      )}
      <button onClick={convert} disabled={!imgs.length || loading}
        className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-xl text-sm font-medium transition w-fit">
        <Download className="w-4 h-4" />
        {loading ? "Building…" : `Convert ${imgs.length > 0 ? `${imgs.length} image${imgs.length > 1 ? "s" : ""}` : ""} to PDF`}
      </button>
    </div>
  );
}

function QuickQRCode() {
  const [url, setUrl] = useState("https://resume.ai");
  const qrRef = useRef(null);

  useEffect(() => {
    if (!url) return;
    const loadQR = async () => {
      const loadScript = (src) =>
        new Promise((res) => {
          if (document.querySelector(`script[src="${src}"]`)) return res();
          const s = document.createElement("script");
          s.src = src; s.onload = res;
          document.head.appendChild(s);
        });
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js");
      if (!qrRef.current || !window.QRCode) return;
      qrRef.current.innerHTML = "";
      new window.QRCode(qrRef.current, {
        text: url, width: 140, height: 140,
        colorDark: "#1e1b4b", colorLight: "#EFF6FF",
        correctLevel: window.QRCode.CorrectLevel.H,
      });
    };
    loadQR();
  }, [url]);

  const download = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL();
    a.download = "qrcode.png";
    a.click();
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start">
      <div className="flex flex-col gap-2 flex-1">
        <input value={url} onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-portfolio.com"
          className="border border-blue-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white" />
        <button onClick={download}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition w-fit">
          <Download className="w-4 h-4" /> Download QR PNG
        </button>
      </div>
      <div ref={qrRef} className="rounded-xl overflow-hidden border border-blue-100 bg-white p-2 shrink-0" />
    </div>
  );
}

function QuickPalette() {
  const [base, setBase] = useState("#6366f1");

  const hexToHsl = (hex) => {
    let r = parseInt(hex.slice(1, 3), 16) / 255;
    let g = parseInt(hex.slice(3, 5), 16) / 255;
    let b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) { h = s = 0; } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        default: h = ((r - g) / d + 4) / 6;
      }
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  };

  const hslToHex = (h, s, l) => {
    s /= 100; l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const [h, s, l] = hexToHsl(base);
  const palette = [
    { label: "50", hex: hslToHex(h, Math.max(s - 20, 5), Math.min(l + 40, 97)) },
    { label: "200", hex: hslToHex(h, Math.max(s - 10, 10), Math.min(l + 20, 85)) },
    { label: "500", hex: base },
    { label: "700", hex: hslToHex(h, Math.min(s + 10, 100), Math.max(l - 20, 15)) },
    { label: "900", hex: hslToHex(h, Math.min(s + 15, 100), Math.max(l - 38, 8)) },
  ];

  const copy = (hex) => { navigator.clipboard?.writeText(hex); };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <label className="text-xs text-gray-600 font-medium">Base color</label>
        <input type="color" value={base} onChange={(e) => setBase(e.target.value)}
          className="w-10 h-10 rounded-lg border border-pink-200 cursor-pointer bg-transparent" />
        <span className="text-xs font-mono text-gray-500">{base}</span>
      </div>
      <div className="flex gap-2 flex-wrap">
        {palette.map((swatch) => (
          <button key={swatch.label} onClick={() => copy(swatch.hex)} title={`Copy ${swatch.hex}`}
            className="flex flex-col items-center gap-1 group">
            <div className="w-12 h-12 rounded-xl border border-white shadow-sm group-hover:scale-110 transition-transform duration-150"
              style={{ backgroundColor: swatch.hex }} />
            <span className="text-[10px] text-gray-500">{swatch.label}</span>
            <span className="text-[9px] font-mono text-gray-400">{swatch.hex}</span>
          </button>
        ))}
      </div>
      <p className="text-[11px] text-gray-400">Click any swatch to copy the hex code</p>
    </div>
  );
}

export default Dashboard;
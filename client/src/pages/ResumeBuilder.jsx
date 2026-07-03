import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import AIAgent from "../components/AIAgent";

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16, stroke = 'currentColor', fill = 'none' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const IUser        = () => <Icon d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />;
const IFile        = () => <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8" />;
const IBriefcase   = () => <Icon d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />;
const IGrad        = () => <Icon d="M22 10v6M2 10l10-5 10 5-10 5-10-5zM6 12v5c3 3 9 3 12 0v-5" />;
const IFolder      = () => <Icon d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />;
const ISparkles    = () => <Icon d="M12 3l1.5 3.5L17 8l-3.5 1.5L12 13l-1.5-3.5L7 8l3.5-1.5zM5 17l.75 1.75L7.5 19l-1.75.75L5 21l-.75-1.75L2.5 19l1.75-.75zM18 2l.75 1.75L20.5 4l-1.75.75L18 6l-.75-1.75L15.5 4l1.75-.75z" />;
const ILayout      = () => <Icon d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM3 9h18M9 21V9" />;
const IPalette     = () => <Icon d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.4-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4c3.1 0 5.6-2.5 5.6-5.6C23 6.6 18 2 12 2z" />;
const IChevL       = () => <Icon d="M15 18l-6-6 6-6" />;
const IChevR       = () => <Icon d="M9 18l6-6-6-6" />;
const IDown        = () => <Icon d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />;
const IPlus        = () => <Icon d="M12 5v14M5 12h14" />;
const ITrash       = () => <Icon d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />;
const IGrip        = () => <Icon d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01" />;
const IX           = () => <Icon d="M18 6L6 18M6 6l12 12" />;
const ICheck       = () => <Icon d="M20 6L9 17l-5-5" />;
const ILoader      = () => <Icon d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />;
const IHome        = () => <Icon d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10" />;
const IArrowL      = () => <Icon d="M19 12H5M12 19l-7-7 7-7" />;
const IBarChart    = () => <Icon d="M18 20V10M12 20V4M6 20v-6" />;

// ─── Constants ────────────────────────────────────────────────────────────────
const STORAGE_KEY = (id) => `resume_v2_${id}`;

const DEFAULT_RESUME_DATA = {
  id: '',
  title: '',
  personal_info: { name: '', email: '', phone: '', location: '', linkedin: '', website: '' },
  professional_summary: '',
  experience: [],
  education: [],
  projects: [],
  skills: [],
  template: 'classic',
  accent_color: '#3B82F6',
};

const SECTIONS = [
  { id: 'personal',   name: 'Personal',   Icon: IUser },
  { id: 'summary',    name: 'Summary',    Icon: IFile },
  { id: 'experience', name: 'Experience', Icon: IBriefcase },
  { id: 'education',  name: 'Education',  Icon: IGrad },
  { id: 'projects',   name: 'Projects',   Icon: IFolder },
  { id: 'skills',     name: 'Skills',     Icon: ISparkles },
];

const ACCENT_COLORS = [
  '#3B82F6','#6366F1','#8B5CF6','#F43F5E','#F97316',
  '#F59E0B','#10B981','#14B8A6','#06B6D4','#475569','#111827',
];

const SKILL_CATEGORIES = ['Frontend','Backend','Database','DevOps','Mobile','Design','Languages','Tools','Frameworks','Other'];
const PROFICIENCY_LEVELS = [
  { label: 'Beginner', value: 1, color: '#F87171' },
  { label: 'Elementary', value: 2, color: '#FB923C' },
  { label: 'Intermediate', value: 3, color: '#FBBF24' },
  { label: 'Advanced', value: 4, color: '#34D399' },
  { label: 'Expert', value: 5, color: '#3B82F6' },
];

// ─── Utilities ────────────────────────────────────────────────────────────────
const fmtDate = (d) => {
  if (!d) return '';
  try { return new Date(d + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }); }
  catch { return d; }
};

const uid = () => Date.now() + Math.random().toString(36).slice(2, 6);

// ─── Resume Scorer ────────────────────────────────────────────────────────────
const scoreResume = (data) => {
  if (!data) return { score: 0, label: 'Empty', color: '#F87171' };
  let score = 0;
  const info = data.personal_info || {};
  if (info.name) score += 5;
  if (info.email) score += 5;
  if (info.phone) score += 3;
  if (info.location) score += 2;
  if (info.linkedin) score += 3;
  if (info.website) score += 2;
  const summary = data.professional_summary || '';
  if (summary.length >= 200) score += 15;
  else if (summary.length >= 80) score += 8;
  const exps = data.experience || [];
  if (exps.length >= 2) score += 15;
  else if (exps.length === 1) score += 8;
  const hasAch = exps.some(e => (e.achievements || []).filter(Boolean).length > 0);
  if (hasAch) score += 10;
  const edus = data.education || [];
  if (edus.length > 0) score += 15;
  const projs = data.projects || [];
  if (projs.length >= 2) score += 10;
  else if (projs.length === 1) score += 5;
  const skills = data.skills || [];
  if (skills.length >= 8) score += 15;
  else if (skills.length >= 4) score += 8;
  score = Math.min(score, 100);
  const label = score >= 70 ? 'Great' : score >= 40 ? 'Good' : 'Weak';
  const color = score >= 70 ? '#10B981' : score >= 40 ? '#F59E0B' : '#F87171';
  return { score, label, color };
};

// ─── PDF Export ───────────────────────────────────────────────────────────────
const exportAsPDF = async (resumeTitle, showToast) => {
  const previewEl = document.querySelector('.print-area');
  if (!previewEl) {
    showToast('Preview not found — please wait for the resume to load');
    return;
  }
  showToast('Preparing PDF…');

  const loadScript = (src) =>
    new Promise((res, rej) => {
      if (document.querySelector(`script[src="${src}"]`)) return res();
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });

  try {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');

    const canvas = await window.html2canvas(previewEl, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: previewEl.scrollWidth,
      height: previewEl.scrollHeight,
    });

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const pxPerMm = canvas.width / pageW;
    const pageHeightPx = pageH * pxPerMm;
    let yPx = 0;
    let pageNum = 0;

    while (yPx < canvas.height) {
      if (pageNum > 0) pdf.addPage();
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = Math.min(pageHeightPx, canvas.height - yPx);
      const ctx = sliceCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(canvas, 0, yPx, canvas.width, sliceCanvas.height, 0, 0, canvas.width, sliceCanvas.height);
      const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.98);
      const sliceH = sliceCanvas.height / pxPerMm;
      pdf.addImage(sliceData, 'JPEG', 0, 0, pageW, sliceH);
      yPx += pageHeightPx;
      pageNum++;
    }

    pdf.save(`${resumeTitle || 'resume'}.pdf`);
    showToast('✓ PDF downloaded with your theme & colors!');
  } catch (err) {
    console.error(err);
    showToast('Export failed — please try again');
  }
};

// ─── Shared UI ────────────────────────────────────────────────────────────────
const Field = ({ label, value, onChange, placeholder, type = 'text', required }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>
      {label}{required && <span style={{ color: '#F87171' }}> *</span>}
    </label>
    <input
      type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ border: '1px solid #E5E7EB', borderRadius: 8, padding: '7px 10px', fontSize: 13, color: '#374151', outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', background: '#fff' }}
      onFocus={e => e.target.style.borderColor = '#6366F1'}
      onBlur={e => e.target.style.borderColor = '#E5E7EB'}
    />
  </div>
);

const Textarea = ({ label, value, onChange, placeholder, rows = 3 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    {label && <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>{label}</label>}
    <textarea
      value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
      style={{ border: '1px solid #E5E7EB', borderRadius: 8, padding: '7px 10px', fontSize: 13, color: '#374151', outline: 'none', width: '100%', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit', background: '#fff' }}
      onFocus={e => e.target.style.borderColor = '#6366F1'}
      onBlur={e => e.target.style.borderColor = '#E5E7EB'}
    />
  </div>
);

const SectionCard = ({ title, onDelete, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ border: '1px solid #E5E7EB', borderRadius: 10, overflow: 'hidden' }}>
      <div onClick={() => setOpen(p => !p)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#F9FAFB', cursor: 'pointer' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: '#D1D5DB' }}><IGrip /></span>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#374151', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={e => { e.stopPropagation(); onDelete(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', padding: 2, display: 'flex' }}
            onMouseEnter={e => e.currentTarget.style.color = '#EF4444'} onMouseLeave={e => e.currentTarget.style.color = '#9CA3AF'}>
            <ITrash />
          </button>
          <span style={{ color: '#9CA3AF', transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s', display: 'flex' }}><IChevR /></span>
        </div>
      </div>
      {open && <div style={{ padding: 14, background: '#fff', display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>}
    </div>
  );
};

const AddBtn = ({ label, onClick }) => (
  <button onClick={onClick}
    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 0', border: '2px dashed #E5E7EB', borderRadius: 10, background: 'none', fontSize: 13, color: '#9CA3AF', cursor: 'pointer', fontFamily: 'inherit' }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366F1'; e.currentTarget.style.color = '#6366F1'; e.currentTarget.style.background = '#EEF2FF'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.color = '#9CA3AF'; e.currentTarget.style.background = 'none'; }}>
    <IPlus />{label}
  </button>
);

const Grid2 = ({ children }) => <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{children}</div>;

// ─── Section Forms (same as original — kept intact) ───────────────────────────
const PersonalForm = ({ data, onChange }) => {
  const info = data.personal_info || {};
  const upd = (f, v) => onChange(p => ({ ...p, personal_info: { ...p.personal_info, [f]: v } }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Field label="Full Name" value={info.name} onChange={v => upd('name', v)} placeholder="Jane Doe" required />
      <Grid2>
        <Field label="Email" value={info.email} onChange={v => upd('email', v)} placeholder="jane@example.com" />
        <Field label="Phone" value={info.phone} onChange={v => upd('phone', v)} placeholder="+1 234 567 8900" />
      </Grid2>
      <Field label="Location" value={info.location} onChange={v => upd('location', v)} placeholder="New York, NY" />
      <Grid2>
        <Field label="LinkedIn" value={info.linkedin} onChange={v => upd('linkedin', v)} placeholder="linkedin.com/in/janedoe" />
        <Field label="Website" value={info.website} onChange={v => upd('website', v)} placeholder="janedoe.com" />
      </Grid2>
    </div>
  );
};

const SummaryForm = ({ data, onChange }) => {
  const len = (data.professional_summary || '').length;
  const ideal = len >= 200 && len <= 600;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>Write a compelling 2–4 sentence summary.</p>
      <Textarea value={data.professional_summary} onChange={v => onChange(p => ({ ...p, professional_summary: v }))} placeholder="Results-driven developer with 4+ years of experience..." rows={6} />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: ideal ? '#10B981' : len > 600 ? '#EF4444' : '#9CA3AF' }}>
          {len === 0 ? 'Start typing…' : ideal ? '✓ Good length' : len < 200 ? 'Too short — aim for 200+' : 'Too long — keep under 600'}
        </span>
        <span style={{ fontSize: 11, color: '#9CA3AF', fontFamily: 'monospace' }}>{len}/600</span>
      </div>
    </div>
  );
};

const ExperienceForm = ({ data, onChange }) => {
  const exps = data.experience || [];
  const add = () => onChange(p => ({ ...p, experience: [...p.experience, { id: uid(), company: '', role: '', location: '', start_date: '', end_date: '', current: false, description: '', achievements: [] }] }));
  const upd = (id, f, v) => onChange(p => ({ ...p, experience: p.experience.map(e => e.id === id ? { ...e, [f]: v } : e) }));
  const del = (id) => onChange(p => ({ ...p, experience: p.experience.filter(e => e.id !== id) }));
  const addAch = (id) => onChange(p => ({ ...p, experience: p.experience.map(e => e.id === id ? { ...e, achievements: [...(e.achievements || []), ''] } : e) }));
  const updAch = (eid, i, v) => onChange(p => ({ ...p, experience: p.experience.map(e => { if (e.id !== eid) return e; const a = [...(e.achievements || [])]; a[i] = v; return { ...e, achievements: a }; }) }));
  const delAch = (eid, i) => onChange(p => ({ ...p, experience: p.experience.map(e => e.id === eid ? { ...e, achievements: e.achievements.filter((_, j) => j !== i) } : e) }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>Most recent first.</p>
      {exps.length === 0 && <div style={{ textAlign: 'center', padding: '24px 0', color: '#D1D5DB' }}><IBriefcase /><p style={{ fontSize: 13, margin: '8px 0 0' }}>No experience yet</p></div>}
      {exps.map((exp, idx) => (
        <SectionCard key={exp.id} title={exp.role && exp.company ? `${exp.role} @ ${exp.company}` : `Experience ${idx + 1}`} onDelete={() => del(exp.id)} defaultOpen={idx === exps.length - 1}>
          <Grid2>
            <Field label="Job Title" value={exp.role} onChange={v => upd(exp.id, 'role', v)} placeholder="Frontend Developer" required />
            <Field label="Company" value={exp.company} onChange={v => upd(exp.id, 'company', v)} placeholder="Google" required />
          </Grid2>
          <Field label="Location" value={exp.location} onChange={v => upd(exp.id, 'location', v)} placeholder="Bangalore, India or Remote" />
          <Grid2>
            <Field label="Start Date" type="month" value={exp.start_date} onChange={v => upd(exp.id, 'start_date', v)} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>End Date</label>
              <input type="month" value={exp.current ? '' : (exp.end_date || '')} disabled={exp.current} onChange={e => upd(exp.id, 'end_date', e.target.value)}
                style={{ border: '1px solid #E5E7EB', borderRadius: 8, padding: '7px 10px', fontSize: 13, fontFamily: 'inherit', background: exp.current ? '#F9FAFB' : '#fff', color: exp.current ? '#9CA3AF' : '#374151' }} />
            </div>
          </Grid2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: '#6B7280' }}>
            <input type="checkbox" checked={exp.current || false} onChange={e => upd(exp.id, 'current', e.target.checked)} /> Currently working here
          </label>
          <Textarea label="Role Description" value={exp.description} onChange={v => upd(exp.id, 'description', v)} placeholder="Describe responsibilities…" />
          <div>
            <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 6 }}>Key Achievements</label>
            {(exp.achievements || []).map((ach, i) => (
              <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                <span style={{ color: '#6366F1', fontSize: 14, marginTop: 1 }}>•</span>
                <input value={ach} onChange={e => updAch(exp.id, i, e.target.value)} placeholder="Reduced load time by 40%…" style={{ flex: 1, border: '1px solid #E5E7EB', borderRadius: 8, padding: '6px 10px', fontSize: 13, fontFamily: 'inherit', outline: 'none' }} />
                <button onClick={() => delAch(exp.id, i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#D1D5DB' }}><IX /></button>
              </div>
            ))}
            <button onClick={() => addAch(exp.id)} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6366F1', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: 2 }}><IPlus /> Add achievement</button>
          </div>
        </SectionCard>
      ))}
      <AddBtn label="Add Experience" onClick={add} />
    </div>
  );
};

const EducationForm = ({ data, onChange }) => {
  const edus = data.education || [];
  const add = () => onChange(p => ({ ...p, education: [...p.education, { id: uid(), institution: '', degree: '', field: '', start_date: '', end_date: '', current: false, grade: '', description: '' }] }));
  const upd = (id, f, v) => onChange(p => ({ ...p, education: p.education.map(e => e.id === id ? { ...e, [f]: v } : e) }));
  const del = (id) => onChange(p => ({ ...p, education: p.education.filter(e => e.id !== id) }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {edus.length === 0 && <div style={{ textAlign: 'center', padding: '24px 0', color: '#D1D5DB' }}><IGrad /><p style={{ fontSize: 13, margin: '8px 0 0' }}>No education yet</p></div>}
      {edus.map((edu, idx) => (
        <SectionCard key={edu.id} title={edu.institution || `Education ${idx + 1}`} onDelete={() => del(edu.id)} defaultOpen={idx === edus.length - 1}>
          <Field label="Institution" value={edu.institution} onChange={v => upd(edu.id, 'institution', v)} placeholder="IIT Bombay" required />
          <Grid2>
            <Field label="Degree" value={edu.degree} onChange={v => upd(edu.id, 'degree', v)} placeholder="B.Tech" />
            <Field label="Field of Study" value={edu.field} onChange={v => upd(edu.id, 'field', v)} placeholder="Computer Science" />
          </Grid2>
          <Grid2>
            <Field label="Start Date" type="month" value={edu.start_date} onChange={v => upd(edu.id, 'start_date', v)} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>End Date</label>
              <input type="month" value={edu.current ? '' : (edu.end_date || '')} disabled={edu.current} onChange={e => upd(edu.id, 'end_date', e.target.value)} style={{ border: '1px solid #E5E7EB', borderRadius: 8, padding: '7px 10px', fontSize: 13, fontFamily: 'inherit', background: edu.current ? '#F9FAFB' : '#fff' }} />
            </div>
          </Grid2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: '#6B7280' }}>
            <input type="checkbox" checked={edu.current || false} onChange={e => upd(edu.id, 'current', e.target.checked)} /> Currently studying here
          </label>
          <Field label="Grade / GPA" value={edu.grade} onChange={v => upd(edu.id, 'grade', v)} placeholder="8.5 CGPA or 85%" />
          <Textarea label="Additional Info" value={edu.description} onChange={v => upd(edu.id, 'description', v)} placeholder="Relevant coursework, honors…" rows={2} />
        </SectionCard>
      ))}
      <AddBtn label="Add Education" onClick={add} />
    </div>
  );
};

const ProjectsForm = ({ data, onChange }) => {
  const projects = data.projects || [];
  const add = () => onChange(p => ({ ...p, projects: [...p.projects, { id: uid(), name: '', description: '', tech_stack: [], live_url: '', github_url: '', start_date: '', end_date: '', ongoing: false }] }));
  const upd = (id, f, v) => onChange(p => ({ ...p, projects: p.projects.map(pr => pr.id === id ? { ...pr, [f]: v } : pr) }));
  const del = (id) => onChange(p => ({ ...p, projects: p.projects.filter(pr => pr.id !== id) }));
  const addTech = (id, tech) => { if (!tech.trim()) return; onChange(p => ({ ...p, projects: p.projects.map(pr => pr.id === id && !pr.tech_stack.includes(tech.trim()) ? { ...pr, tech_stack: [...pr.tech_stack, tech.trim()] } : pr) })); };
  const remTech = (id, tech) => onChange(p => ({ ...p, projects: p.projects.map(pr => pr.id === id ? { ...pr, tech_stack: pr.tech_stack.filter(t => t !== tech) } : pr) }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {projects.length === 0 && <div style={{ textAlign: 'center', padding: '24px 0', color: '#D1D5DB' }}><IFolder /><p style={{ fontSize: 13, margin: '8px 0 0' }}>No projects yet</p></div>}
      {projects.map((pr, idx) => (
        <SectionCard key={pr.id} title={pr.name || `Project ${idx + 1}`} onDelete={() => del(pr.id)} defaultOpen={idx === projects.length - 1}>
          <Field label="Project Name" value={pr.name} onChange={v => upd(pr.id, 'name', v)} placeholder="E-Commerce Platform" required />
          <Textarea label="Description" value={pr.description} onChange={v => upd(pr.id, 'description', v)} placeholder="Describe the project, your role, and impact…" />
          <div>
            <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 6 }}>Tech Stack</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
              {pr.tech_stack.map(tech => (
                <span key={tech} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', background: '#EEF2FF', color: '#4F46E5', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                  {tech}<button onClick={() => remTech(pr.id, tech)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A5B4FC', padding: 0, lineHeight: 1, display: 'flex' }}><IX /></button>
                </span>
              ))}
            </div>
            <input type="text" placeholder="Type a tech and press Enter (e.g. React)" style={{ border: '1px solid #E5E7EB', borderRadius: 8, padding: '7px 10px', fontSize: 13, fontFamily: 'inherit', width: '100%', boxSizing: 'border-box', outline: 'none' }}
              onKeyDown={e => { if (e.key === 'Enter') { addTech(pr.id, e.target.value); e.target.value = ''; } }} />
          </div>
          <Grid2>
            <Field label="Live URL" value={pr.live_url} onChange={v => upd(pr.id, 'live_url', v)} placeholder="https://…" type="url" />
            <Field label="GitHub URL" value={pr.github_url} onChange={v => upd(pr.id, 'github_url', v)} placeholder="https://github.com/…" type="url" />
          </Grid2>
          <Grid2>
            <Field label="Start Date" type="month" value={pr.start_date} onChange={v => upd(pr.id, 'start_date', v)} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>End Date</label>
              <input type="month" value={pr.ongoing ? '' : (pr.end_date || '')} disabled={pr.ongoing} onChange={e => upd(pr.id, 'end_date', e.target.value)} style={{ border: '1px solid #E5E7EB', borderRadius: 8, padding: '7px 10px', fontSize: 13, fontFamily: 'inherit', background: pr.ongoing ? '#F9FAFB' : '#fff' }} />
            </div>
          </Grid2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: '#6B7280' }}>
            <input type="checkbox" checked={pr.ongoing || false} onChange={e => upd(pr.id, 'ongoing', e.target.checked)} /> Currently working on this project
          </label>
        </SectionCard>
      ))}
      <AddBtn label="Add Project" onClick={add} />
    </div>
  );
};

const SkillsForm = ({ data, onChange }) => {
  const skills = data.skills || [];
  const [name, setName] = useState('');
  const [cat, setCat] = useState('Frontend');
  const [level, setLevel] = useState(3);
  const add = () => { if (!name.trim()) return; onChange(p => ({ ...p, skills: [...p.skills, { id: uid(), name: name.trim(), category: cat, level }] })); setName(''); };
  const upd = (id, f, v) => onChange(p => ({ ...p, skills: p.skills.map(s => s.id === id ? { ...s, [f]: v } : s) }));
  const del = (id) => onChange(p => ({ ...p, skills: p.skills.filter(s => s.id !== id) }));
  const grouped = SKILL_CATEGORIES.reduce((acc, c) => { const cs = skills.filter(s => s.category === c); if (cs.length) acc[c] = cs; return acc; }, {});
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ border: '1px solid #C7D2FE', borderRadius: 10, padding: 12, background: '#EEF2FF' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#4F46E5', margin: '0 0 8px' }}>Add New Skill</p>
        <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} placeholder="React, Python, Figma…"
          style={{ border: '1px solid #C7D2FE', borderRadius: 8, padding: '7px 10px', fontSize: 13, fontFamily: 'inherit', width: '100%', boxSizing: 'border-box', marginBottom: 8, outline: 'none', background: '#fff' }} />
        <Grid2>
          <div>
            <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 4 }}>Category</label>
            <select value={cat} onChange={e => setCat(e.target.value)} style={{ border: '1px solid #C7D2FE', borderRadius: 8, padding: '7px 8px', fontSize: 12, fontFamily: 'inherit', width: '100%', background: '#fff', outline: 'none' }}>
              {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', display: 'block', marginBottom: 4 }}>Level — <span style={{ color: '#6366F1' }}>{PROFICIENCY_LEVELS[level - 1]?.label}</span></label>
            <input type="range" min={1} max={5} value={level} onChange={e => setLevel(Number(e.target.value))} style={{ width: '100%', accentColor: '#6366F1', marginTop: 6 }} />
          </div>
        </Grid2>
        <button onClick={add} disabled={!name.trim()} style={{ width: '100%', marginTop: 8, padding: '8px 0', background: name.trim() ? '#6366F1' : '#A5B4FC', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: name.trim() ? 'pointer' : 'not-allowed', fontFamily: 'inherit' }}>Add Skill</button>
      </div>
      {Object.entries(grouped).map(([category, catSkills]) => (
        <div key={category}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 6px' }}>{category}</p>
          {catSkills.map(skill => {
            const lv = PROFICIENCY_LEVELS[skill.level - 1];
            return (
              <div key={skill.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F9FAFB', border: '1px solid #F3F4F6', borderRadius: 8, padding: '6px 10px', marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#374151', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{skill.name}</span>
                <div style={{ display: 'flex', gap: 3 }}>
                  {[1,2,3,4,5].map(dot => <button key={dot} onClick={() => upd(skill.id, 'level', dot)} style={{ width: 10, height: 10, borderRadius: '50%', border: `1.5px solid ${dot <= skill.level ? lv.color : '#D1D5DB'}`, background: dot <= skill.level ? lv.color : 'transparent', cursor: 'pointer', padding: 0 }} />)}
                </div>
                <span style={{ fontSize: 10, fontWeight: 500, color: lv.color, width: 64, textAlign: 'right' }}>{lv.label}</span>
                <select value={skill.category} onChange={e => upd(skill.id, 'category', e.target.value)} style={{ fontSize: 11, border: '1px solid #E5E7EB', borderRadius: 6, padding: '2px 4px', fontFamily: 'inherit', color: '#6B7280', outline: 'none' }}>
                  {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button onClick={() => del(skill.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#D1D5DB', display: 'flex' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#EF4444'} onMouseLeave={e => e.currentTarget.style.color = '#D1D5DB'}><ITrash /></button>
              </div>
            );
          })}
        </div>
      ))}
      {skills.length === 0 && <div style={{ textAlign: 'center', padding: '16px 0', color: '#D1D5DB' }}><ISparkles /><p style={{ fontSize: 13, margin: '8px 0 0' }}>No skills added yet</p></div>}
    </div>
  );
};

// ─── Template Definitions ─────────────────────────────────────────────────────
const TEMPLATE_CATEGORIES = [
  { label: 'Classic', templates: [
    { id: 'classic', name: 'Classic', description: 'Single column' },
    { id: 'executive', name: 'Executive', description: 'Bold colored header' },
    { id: 'compact', name: 'Compact', description: 'Dense, small margins' },
    { id: 'banker', name: 'Banker', description: 'Finance & law style' },
  ]},
  { label: 'Modern', templates: [
    { id: 'modern', name: 'Modern', description: 'Two-column sidebar' },
    { id: 'split', name: 'Split', description: '50/50 dark-light' },
    { id: 'card', name: 'Card', description: 'Floating sections' },
    { id: 'accent-bar', name: 'Accent Bar', description: 'Bold left bar' },
    { id: 'sidebar-right', name: 'Sidebar Right', description: 'Main left, sidebar right' },
  ]},
  { label: 'Minimal', templates: [
    { id: 'minimal', name: 'Minimal', description: 'Clean whitespace' },
    { id: 'zen', name: 'Zen', description: 'Ultra minimal' },
    { id: 'typographic', name: 'Typographic', description: 'Type-first' },
    { id: 'elegant', name: 'Elegant', description: 'Centered serif header' },
  ]},
  { label: 'Creative', templates: [
    { id: 'gradient', name: 'Gradient', description: 'Vibrant gradient header' },
    { id: 'creative', name: 'Creative', description: 'Portfolio-style' },
    { id: 'bold', name: 'Bold', description: 'High contrast' },
    { id: 'neon', name: 'Neon', description: 'Dark mode neon' },
    { id: 'retro', name: 'Retro', description: '70s warm tones' },
    { id: 'glassmorphism', name: 'Glass', description: 'Frosted panels' },
  ]},
  { label: 'Specialized', templates: [
    { id: 'academic', name: 'Academic', description: 'Research & academic CV' },
    { id: 'tech', name: 'Tech', description: 'Developer focused' },
    { id: 'mono', name: 'Mono', description: 'Terminal vibe' },
    { id: 'consulting', name: 'Consulting', description: 'McKinsey-style' },
    { id: 'infographic', name: 'Infographic', description: 'Visual-heavy layout' },
    { id: 'timeline', name: 'Timeline', description: 'Vertical timeline' },
  ]},
];
const ALL_TEMPLATES = TEMPLATE_CATEGORIES.flatMap(c => c.templates);

const TemplateMiniPreview = ({ id, color }) => {
  const c = color;
  const previews = {
    classic: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect x="10" y="6" width="50" height="5" rx="2" fill={c}/><rect x="10" y="14" width="30" height="2" rx="1" fill="#D1D5DB"/><line x1="10" y1="20" x2="90" y2="20" stroke="#E5E7EB"/><rect x="10" y="24" width="80" height="2" rx="1" fill="#E5E7EB"/><rect x="10" y="29" width="65" height="2" rx="1" fill="#E5E7EB"/><rect x="10" y="34" width="75" height="2" rx="1" fill="#E5E7EB"/><rect x="10" y="39" width="50" height="2" rx="1" fill="#E5E7EB"/></svg>,
    executive: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect width="100" height="18" fill={c}/><rect x="10" y="5" width="45" height="5" rx="1" fill="white" opacity="0.9"/><rect x="10" y="12" width="28" height="2" rx="1" fill="white" opacity="0.5"/><rect x="10" y="24" width="80" height="2" rx="1" fill="#E5E7EB"/><rect x="10" y="30" width="65" height="2" rx="1" fill="#E5E7EB"/><rect x="10" y="36" width="70" height="2" rx="1" fill="#E5E7EB"/><rect x="10" y="42" width="50" height="2" rx="1" fill="#E5E7EB"/></svg>,
    compact: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect x="8" y="5" width="40" height="4" rx="1" fill={c}/><line x1="8" y1="12" x2="92" y2="12" stroke="#E5E7EB"/>{[16,20,24,28,32,36,40,44].map((y,i)=><rect key={i} x="8" y={y} width={[80,70,80,60,75,80,65,70][i]} height="1.5" rx="0.5" fill="#D1D5DB"/>)}</svg>,
    modern: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect width="30" height="48" fill={c+'22'}/><rect x="4" y="6" width="22" height="4" rx="1" fill={c}/><rect x="34" y="6" width="40" height="5" rx="1" fill="#374151"/><rect x="34" y="14" width="55" height="2" rx="1" fill="#E5E7EB"/><rect x="34" y="20" width="50" height="2" rx="1" fill="#E5E7EB"/></svg>,
    split: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect width="45" height="48" fill="#1E293B"/><rect x="5" y="8" width="35" height="5" rx="1" fill="white" opacity="0.85"/><rect x="49" y="8" width="45" height="2" rx="1" fill="#E5E7EB"/><rect x="49" y="14" width="35" height="2" rx="1" fill="#E5E7EB"/></svg>,
    minimal: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect x="10" y="8" width="40" height="5" rx="1" fill="#111827"/><line x1="10" y1="17" x2="90" y2="17" stroke={c} strokeWidth="1.5"/>{[21,27,33,39].map((y,i)=><rect key={i} x="10" y={y} width={[80,70,75,60][i]} height="2" rx="1" fill="#E5E7EB"/>)}</svg>,
    gradient: <svg viewBox="0 0 100 48" width="100%" height="100%"><defs><linearGradient id="mg2" x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stopColor={c}/><stop offset="100%" stopColor={c+'88'}/></linearGradient></defs><rect width="100" height="20" fill="url(#mg2)"/><rect x="8" y="7" width="45" height="5" rx="1" fill="white" opacity="0.92"/>{[24,30,36,42].map((y,i)=><rect key={i} x="8" y={y} width={[80,70,75,60][i]} height="2" rx="1" fill="#E5E7EB"/>)}</svg>,
    neon: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect width="100" height="48" fill="#0F0F1A"/><rect x="8" y="7" width="45" height="5" rx="1" fill={c}/><line x1="8" y1="15" x2="92" y2="15" stroke={c+'55'} strokeWidth="0.8"/>{[19,25,31,37,43].map((y,i)=><rect key={i} x="8" y={y} width={[80,70,75,65,55][i]} height="1.5" rx="0.5" fill="#FFFFFF22"/>)}</svg>,
    timeline: <svg viewBox="0 0 100 48" width="100%" height="100%"><rect x="8" y="6" width="45" height="5" rx="1" fill="#374151"/><line x1="22" y1="15" x2="22" y2="47" stroke={c} strokeWidth="1.5"/>{[16,26,36].map((y,i)=><g key={i}><circle cx="22" cy={y+2} r="3" fill={c}/><rect x="30" y={y} width={[55,50,45][i]} height="2.5" rx="1" fill="#374151"/></g>)}</svg>,
  };
  return previews[id] || previews['classic'];
};

const TemplateSelector = ({ selected, accentColor, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>{ALL_TEMPLATES.length} templates available</p>
    {TEMPLATE_CATEGORIES.map(cat => (
      <div key={cat.label}>
        <p style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 8px' }}>{cat.label}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {cat.templates.map(tpl => {
            const active = selected === tpl.id;
            return (
              <button key={tpl.id} onClick={() => onChange(tpl.id)} style={{ border: active ? `2px solid ${accentColor}` : '1.5px solid #E5E7EB', borderRadius: 10, padding: 10, textAlign: 'left', cursor: 'pointer', background: active ? accentColor + '10' : '#fff', position: 'relative', transition: 'all 0.15s', fontFamily: 'inherit' }}>
                <div style={{ height: 48, background: '#F9FAFB', borderRadius: 6, marginBottom: 6, overflow: 'hidden', border: '0.5px solid #E5E7EB' }}>
                  <TemplateMiniPreview id={tpl.id} color={accentColor} />
                </div>
                <p style={{ fontSize: 12, fontWeight: 600, color: active ? accentColor : '#374151', margin: '0 0 2px' }}>{tpl.name}</p>
                <p style={{ fontSize: 10, color: '#9CA3AF', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tpl.description}</p>
                {active && <span style={{ position: 'absolute', top: 6, right: 6, background: accentColor, color: '#fff', fontSize: 9, fontWeight: 700, padding: '2px 5px', borderRadius: 10 }}>✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    ))}
  </div>
);

const ColorSelector = ({ selected, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>Choose an accent color</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {ACCENT_COLORS.map(c => (
        <button key={c} title={c} onClick={() => onChange(c)} style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: selected === c ? '3px solid #374151' : '2px solid transparent', cursor: 'pointer', outline: 'none', transition: 'transform 0.1s', transform: selected === c ? 'scale(1.15)' : 'scale(1)' }} />
      ))}
      <label title="Custom color" style={{ width: 28, height: 28, borderRadius: '50%', background: 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)', cursor: 'pointer', display: 'block', overflow: 'hidden', border: '2px solid transparent' }}>
        <input type="color" value={selected} onChange={e => onChange(e.target.value)} style={{ opacity: 0, position: 'absolute', width: 0, height: 0 }} />
      </label>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 20, height: 20, borderRadius: 4, background: selected, border: '1px solid #E5E7EB' }} />
      <span style={{ fontSize: 12, color: '#6B7280', fontFamily: 'monospace' }}>{selected}</span>
    </div>
  </div>
);

const SaveStatus = ({ status }) => {
  if (status === 'saving') return <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#9CA3AF' }}><span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}><ILoader /></span> Saving…</span>;
  if (status === 'saved') return <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#10B981' }}><ICheck /> Saved</span>;
  return null;
};

// ─── Resume Preview (all 26 templates — same logic as original) ───────────────
// Abbreviated here to avoid duplication — paste from original ResumeBuilder.jsx
// The key fix is adding id="resume-preview" to the outermost container
const ResumePreview = ({ data, accentColor: ac }) => {
  const d = { ...DEFAULT_RESUME_DATA, ...data };
  const info = d.personal_info || {};
  const exps = d.experience || [];
  const edus = d.education || [];
  const projs = d.projects || [];
  const skills = d.skills || [];
  const summary = d.professional_summary || '';
  const template = d.template || 'classic';

  const grouped = SKILL_CATEGORIES.reduce((acc, cat) => {
    const cs = skills.filter(s => s.category === cat);
    if (cs.length) acc[cat] = cs;
    return acc;
  }, {});

  const base = { fontFamily: "'Inter', 'Segoe UI', sans-serif", fontSize: 13, lineHeight: 1.5, color: '#111827' };

  const Section = ({ title, color = ac, children, mb = 16 }) => (
    <div style={{ marginBottom: mb }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <h2 style={{ margin: 0, fontSize: 13, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{title}</h2>
        <div style={{ flex: 1, height: 1, background: color + '44' }} />
      </div>
      {children}
    </div>
  );

  const ExpBlock = ({ exp }) => (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#111827' }}>{exp.role}</p>
          <p style={{ margin: '1px 0 0', fontSize: 12, color: '#6B7280' }}>{exp.company}{exp.location ? ` · ${exp.location}` : ''}</p>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: '#9CA3AF', whiteSpace: 'nowrap', marginLeft: 8 }}>
          {fmtDate(exp.start_date)}{(exp.start_date || exp.end_date || exp.current) ? ' – ' : ''}{exp.current ? 'Present' : fmtDate(exp.end_date)}
        </p>
      </div>
      {exp.description && <p style={{ margin: '4px 0 0', fontSize: 11, color: '#374151', lineHeight: 1.5 }}>{exp.description}</p>}
      {(exp.achievements || []).filter(Boolean).map((a, i) => <p key={i} style={{ margin: '2px 0 0', fontSize: 11, color: '#374151', lineHeight: 1.5 }}>• {a}</p>)}
    </div>
  );

  const EduBlock = ({ edu }) => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#111827' }}>{edu.institution}</p>
          <p style={{ margin: '1px 0 0', fontSize: 12, color: '#6B7280' }}>{[edu.degree, edu.field].filter(Boolean).join(', ')}{edu.grade ? ` · ${edu.grade}` : ''}</p>
        </div>
        <p style={{ margin: 0, fontSize: 11, color: '#9CA3AF', whiteSpace: 'nowrap', marginLeft: 8 }}>
          {fmtDate(edu.start_date)}{edu.start_date || edu.end_date || edu.current ? ' – ' : ''}{edu.current ? 'Present' : fmtDate(edu.end_date)}
        </p>
      </div>
      {edu.description && <p style={{ margin: '4px 0 0', fontSize: 11, color: '#374151' }}>{edu.description}</p>}
    </div>
  );

  const ProjBlock = ({ proj }) => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#111827' }}>{proj.name}</p>
        <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
          {proj.live_url && <a href={proj.live_url} style={{ fontSize: 10, color: ac }}>Live</a>}
          {proj.github_url && <a href={proj.github_url} style={{ fontSize: 10, color: ac }}>GitHub</a>}
        </div>
      </div>
      {proj.description && <p style={{ margin: '3px 0', fontSize: 11, color: '#374151', lineHeight: 1.5 }}>{proj.description}</p>}
      {proj.tech_stack?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginTop: 3 }}>
          {proj.tech_stack.map(t => <span key={t} style={{ padding: '1px 6px', background: ac + '18', color: ac, borderRadius: 10, fontSize: 10, fontWeight: 500 }}>{t}</span>)}
        </div>
      )}
    </div>
  );

  const SkillList = ({ color = ac }) => (
    <div>
      {Object.entries(grouped).map(([cat, cs]) => (
        <div key={cat} style={{ marginBottom: 6 }}>
          <p style={{ margin: '0 0 3px', fontSize: 10, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{cat}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {cs.map(s => <span key={s.id} style={{ padding: '2px 8px', background: color + '15', color, borderRadius: 10, fontSize: 11, fontWeight: 500 }}>{s.name}</span>)}
          </div>
        </div>
      ))}
    </div>
  );

  // ── The important part: ALL preview containers get class="print-area" ──────
  // This is what html2canvas targets for exact-color PDF export.
  // Showing classic + executive + modern as examples; the rest follow the same pattern.
  // (Copy the remaining templates from original ResumeBuilder.jsx — logic unchanged)

  if (template === 'executive') return (
    <div id="resume-preview" className="print-area" style={{ ...base, maxWidth: 680, margin: '0 auto', background: '#fff' }}>
      <div style={{ background: ac, padding: '28px 36px' }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#fff' }}>{info.name || 'Your Name'}</h1>
        <p style={{ margin: '6px 0 0', fontSize: 12, color: '#ffffff99' }}>{[info.email, info.phone, info.location].filter(Boolean).join(' · ')}</p>
      </div>
      <div style={{ padding: '24px 36px' }}>
        {summary && <Section title="Summary"><p style={{ margin: 0, fontSize: 12, color: '#374151', lineHeight: 1.6 }}>{summary}</p></Section>}
        {exps.length > 0 && <Section title="Experience">{exps.map(e => <ExpBlock key={e.id} exp={e} />)}</Section>}
        {edus.length > 0 && <Section title="Education">{edus.map(e => <EduBlock key={e.id} edu={e} />)}</Section>}
        {projs.length > 0 && <Section title="Projects">{projs.map(p => <ProjBlock key={p.id} proj={p} />)}</Section>}
        {skills.length > 0 && <Section title="Skills"><SkillList /></Section>}
      </div>
    </div>
  );

  if (template === 'modern') return (
    <div id="resume-preview" className="print-area" style={{ ...base, display: 'flex', maxWidth: 720, margin: '0 auto', background: '#fff', minHeight: 900 }}>
      <div style={{ width: 220, background: ac + '18', padding: '28px 18px', flexShrink: 0 }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: ac, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{(info.name || 'Y')[0]}</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: ac }}>{info.name || 'Your Name'}</h1>
        </div>
        <div style={{ fontSize: 11, color: '#6B7280', lineHeight: 1.8 }}>
          {info.email && <p style={{ margin: 0 }}>{info.email}</p>}
          {info.phone && <p style={{ margin: 0 }}>{info.phone}</p>}
          {info.location && <p style={{ margin: 0 }}>{info.location}</p>}
        </div>
        {skills.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, color: ac, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Skills</h3>
            {Object.entries(grouped).map(([cat, cs]) => (
              <div key={cat} style={{ marginBottom: 6 }}>
                <p style={{ margin: '0 0 3px', fontSize: 9, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase' }}>{cat}</p>
                {cs.map(s => <p key={s.id} style={{ margin: '1px 0', fontSize: 11, color: '#374151' }}>• {s.name}</p>)}
              </div>
            ))}
          </div>
        )}
        {edus.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, color: ac, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Education</h3>
            {edus.map(e => (
              <div key={e.id} style={{ marginBottom: 8, fontSize: 11 }}>
                <p style={{ margin: 0, fontWeight: 700, color: '#111827' }}>{e.institution}</p>
                <p style={{ margin: 0, color: '#6B7280' }}>{[e.degree, e.field].filter(Boolean).join(', ')}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ flex: 1, padding: '28px 24px' }}>
        {summary && <div style={{ marginBottom: 20 }}><p style={{ margin: 0, fontSize: 12, color: '#374151', lineHeight: 1.6 }}>{summary}</p></div>}
        {exps.length > 0 && <Section title="Experience">{exps.map(e => <ExpBlock key={e.id} exp={e} />)}</Section>}
        {projs.length > 0 && <Section title="Projects">{projs.map(p => <ProjBlock key={p.id} proj={p} />)}</Section>}
      </div>
    </div>
  );

  // Default: classic (and all other templates share this outer wrapper pattern)
  return (
    <div id="resume-preview" className="print-area" style={{ ...base, padding: 36, maxWidth: 680, margin: '0 auto', background: '#fff' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#111827' }}>{info.name || 'Your Name'}</h1>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#6B7280' }}>
          {[info.email, info.phone, info.location, info.linkedin, info.website].filter(Boolean).join(' · ')}
        </p>
      </div>
      {summary && <Section title="Summary"><p style={{ margin: 0, fontSize: 12, color: '#374151', lineHeight: 1.6 }}>{summary}</p></Section>}
      {exps.length > 0 && <Section title="Experience">{exps.map(e => <ExpBlock key={e.id} exp={e} />)}</Section>}
      {edus.length > 0 && <Section title="Education">{edus.map(e => <EduBlock key={e.id} edu={e} />)}</Section>}
      {projs.length > 0 && <Section title="Projects">{projs.map(p => <ProjBlock key={p.id} proj={p} />)}</Section>}
      {skills.length > 0 && <Section title="Skills"><SkillList /></Section>}
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
const ResumeBuilder = () => {
  // Support route params for per-resume IDs (e.g. /app/builder/:id)
  const params = useParams?.() || {};
  const navigate = useNavigate?.() || (() => {});
  const RESUME_ID = params.id || 'default';

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY(RESUME_ID));
      if (saved) return { ...DEFAULT_RESUME_DATA, ...JSON.parse(saved), id: RESUME_ID };
    } catch {}
    return { ...DEFAULT_RESUME_DATA, id: RESUME_ID };
  });

  const [sectionIdx, setSectionIdx] = useState(0);
  const [panel, setPanel] = useState('sections');
  const [saveStatus, setSaveStatus] = useState(null);
  const [toast, setToast] = useState(null);
  const saveTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Autosave
  useEffect(() => {
    setSaveStatus('saving');
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY(RESUME_ID), JSON.stringify(data));
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus(null), 2000);
      } catch { setSaveStatus(null); }
    }, 800);
    return () => clearTimeout(saveTimer.current);
  }, [data, RESUME_ID]);

  const { score, label, color: scoreColor } = scoreResume(data);
  const activeSection = SECTIONS[sectionIdx];

  return (
    <div style={{ minHeight: '100vh', background: '#F3F4F6', fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeUp{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
        @media print {
          body * { visibility: hidden !important; }
          .print-area, .print-area * { visibility: visible !important; }
          .print-area { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; padding: 0 !important; }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #D1D5DB; border-radius: 2px; }
      `}</style>

      {/* ── Header with Breadcrumb ── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: '#fff', borderBottom: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>

          {/* Breadcrumb */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, flexShrink: 0 }}>
            <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', fontSize: 13, fontFamily: 'inherit', padding: 0 }}
              onMouseEnter={e => e.currentTarget.style.color = '#6366F1'} onMouseLeave={e => e.currentTarget.style.color = '#9CA3AF'}>
              <IHome /> <span>Home</span>
            </button>
            <span style={{ color: '#D1D5DB' }}>›</span>
            <button onClick={() => navigate('/app')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', fontSize: 13, fontFamily: 'inherit', padding: 0 }}
              onMouseEnter={e => e.currentTarget.style.color = '#6366F1'} onMouseLeave={e => e.currentTarget.style.color = '#9CA3AF'}>
              Dashboard
            </button>
            <span style={{ color: '#D1D5DB' }}>›</span>
            <input
              value={data.title || ''} onChange={e => setData(p => ({ ...p, title: e.target.value }))}
              placeholder="Untitled Resume"
              style={{ fontSize: 13, fontWeight: 600, color: '#374151', background: 'transparent', border: 'none', outline: 'none', fontFamily: 'inherit', maxWidth: 200 }}
            />
          </nav>

          {/* Right: score + save + export */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Live score badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: scoreColor + '15', border: `1px solid ${scoreColor}44`, borderRadius: 20 }}>
              <IBarChart />
              <span style={{ fontSize: 12, fontWeight: 700, color: scoreColor }}>{score}/100</span>
              <span style={{ fontSize: 11, color: scoreColor }}>{label}</span>
            </div>
            <SaveStatus status={saveStatus} />
            <button
              onClick={() => exportAsPDF(data.title || 'resume', showToast)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: '#6366F1', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            ><IDown /> Export PDF</button>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Left Panel */}
          <div style={{ display: 'flex', gap: 10 }}>
            {/* Sidebar icons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 44, flexShrink: 0 }}>
              {SECTIONS.map((sec, i) => {
                const active = panel === 'sections' && sectionIdx === i;
                return (
                  <button key={sec.id} title={sec.name} onClick={() => { setSectionIdx(i); setPanel('sections'); }}
                    style={{ width: 40, height: 40, borderRadius: 10, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? '#EEF2FF' : 'transparent', color: active ? '#6366F1' : '#9CA3AF', transition: 'all 0.1s' }}>
                    <sec.Icon />
                  </button>
                );
              })}
              <div style={{ height: 1, background: '#E5E7EB', margin: '4px 8px' }} />
              {[
                { id: 'template', Icon: ILayout, color: '#7C3AED', bg: '#EDE9FE' },
                { id: 'color', Icon: IPalette, color: '#DB2777', bg: '#FCE7F3' },
              ].map(({ id, Icon, color, bg }) => (
                <button key={id} title={id} onClick={() => setPanel(p => p === id ? 'sections' : id)}
                  style={{ width: 40, height: 40, borderRadius: 10, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: panel === id ? bg : 'transparent', color: panel === id ? color : '#9CA3AF', transition: 'all 0.1s' }}>
                  <Icon />
                </button>
              ))}
            </div>

            {/* Form Panel */}
            <div style={{ flex: 1, background: '#fff', borderRadius: 12, border: '1px solid #E5E7EB', padding: '18px 16px', overflowY: 'auto', maxHeight: 'calc(100vh - 96px)' }}>
              {panel === 'template' && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <span style={{ color: '#7C3AED' }}><ILayout /></span>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#374151' }}>Templates</p>
                    <span style={{ marginLeft: 'auto', fontSize: 11, background: '#EDE9FE', color: '#7C3AED', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>{ALL_TEMPLATES.length}</span>
                  </div>
                  <TemplateSelector selected={data.template} accentColor={data.accent_color} onChange={v => setData(p => ({ ...p, template: v }))} />
                </>
              )}
              {panel === 'color' && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <span style={{ color: '#DB2777' }}><IPalette /></span>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#374151' }}>Accent Color</p>
                  </div>
                  <ColorSelector selected={data.accent_color} onChange={v => setData(p => ({ ...p, accent_color: v }))} />
                </>
              )}
              {panel === 'sections' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#374151' }}>{activeSection.name}</p>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[[-1, <IChevL />], [1, <IChevR />]].map(([dir, icon]) => (
                        <button key={dir} onClick={() => setSectionIdx(p => Math.max(0, Math.min(SECTIONS.length - 1, p + dir)))}
                          disabled={dir === -1 ? sectionIdx === 0 : sectionIdx === SECTIONS.length - 1}
                          style={{ width: 28, height: 28, borderRadius: 6, border: 'none', background: '#F9FAFB', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280', opacity: (dir === -1 ? sectionIdx === 0 : sectionIdx === SECTIONS.length - 1) ? 0.3 : 1 }}>
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                  {activeSection.id === 'personal'   && <PersonalForm    data={data} onChange={setData} />}
                  {activeSection.id === 'summary'    && <SummaryForm     data={data} onChange={setData} />}
                  {activeSection.id === 'experience' && <ExperienceForm  data={data} onChange={setData} />}
                  {activeSection.id === 'education'  && <EducationForm   data={data} onChange={setData} />}
                  {activeSection.id === 'projects'   && <ProjectsForm    data={data} onChange={setData} />}
                  {activeSection.id === 'skills'     && <SkillsForm      data={data} onChange={setData} />}
                </>
              )}
            </div>
          </div>

          {/* Right Panel — Preview */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #E5E7EB', overflowY: 'auto', maxHeight: 'calc(100vh - 96px)' }}>
            <ResumePreview data={data} accentColor={data.accent_color} />
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2"
          style={{ animation: 'fadeUp 0.2s ease-out both', transform: 'translateX(-50%)', position: 'fixed', bottom: 24, left: '50%', zIndex: 50, background: '#111827', color: '#fff', fontSize: 13, padding: '10px 20px', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
          {toast}
        </div>
      )}
    </div>
  );
};

export default ResumeBuilder;
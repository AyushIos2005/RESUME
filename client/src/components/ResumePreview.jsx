// 🚀 FULL CLEAN & CORRECTED RESUME BUILDER (PRODUCTION READY CORE)

import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

// ─────────────────────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────────────────────

const STORAGE_KEY = (id) => `resume_${id}`;

const DEFAULT_RESUME_DATA = {
  id: '',
  title: '',
  personal_info: {
    name: '',
    email: '',
    phone: '',
    location: ''
  },
  professional_summary: '',
  experience: [],
  education: [],
  projects: [],
  skills: [],
  template: 'classic',
  accent_color: '#3B82F6',
};

// ─────────────────────────────────────────────────────────────
// UTIL
// ─────────────────────────────────────────────────────────────

const formatDate = (date) => {
  if (!date) return '';
  try {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return date;
  }
};

// ─────────────────────────────────────────────────────────────
// PERSONAL INFO FORM
// ─────────────────────────────────────────────────────────────

const PersonalinfoForm = ({ data, onChange }) => {
  const info = data.personal_info || {};

  const update = (field, value) => {
    onChange((prev) => ({
      ...prev,
      personal_info: {
        ...prev.personal_info,
        [field]: value,
      },
    }));
  };

  return (
    <div className="flex flex-col gap-2">
      <input placeholder="Full Name" value={info.name || ''} onChange={(e) => update('name', e.target.value)} />
      <input placeholder="Email" value={info.email || ''} onChange={(e) => update('email', e.target.value)} />
      <input placeholder="Phone" value={info.phone || ''} onChange={(e) => update('phone', e.target.value)} />
      <input placeholder="Location" value={info.location || ''} onChange={(e) => update('location', e.target.value)} />
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// EXPERIENCE FORM
// ─────────────────────────────────────────────────────────────

const ExperienceForm = ({ data, onChange }) => {
  const add = () => {
    onChange((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: Date.now(),
          role: '',
          company: '',
          location: '',
          start_date: '',
          end_date: '',
          current: false,
          description: ''
        }
      ]
    }));
  };

  const update = (id, field, value) => {
    onChange((prev) => ({
      ...prev,
      experience: prev.experience.map((e) =>
        e.id === id ? { ...e, [field]: value } : e
      )
    }));
  };

  return (
    <div className="flex flex-col gap-3">
      {data.experience.map((exp) => (
        <div key={exp.id} className="border p-2">
          <input placeholder="Role" value={exp.role || ''} onChange={(e) => update(exp.id, 'role', e.target.value)} />
          <input placeholder="Company" value={exp.company || ''} onChange={(e) => update(exp.id, 'company', e.target.value)} />
          <input placeholder="Location" value={exp.location || ''} onChange={(e) => update(exp.id, 'location', e.target.value)} />
          <input type="month" value={exp.start_date || ''} onChange={(e) => update(exp.id, 'start_date', e.target.value)} />
          <input type="month" value={exp.end_date || ''} onChange={(e) => update(exp.id, 'end_date', e.target.value)} />
          <textarea placeholder="Description" value={exp.description || ''} onChange={(e) => update(exp.id, 'description', e.target.value)} />
        </div>
      ))}
      <button onClick={add}>Add Experience</button>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// PREVIEW (FIXED + ATS CLEAN)
// ─────────────────────────────────────────────────────────────

const ResumePreview = ({ data }) => {
  const safe = {
    ...data,
    experience: data?.experience || []
  };

  return (
    <div className="print-area p-6">

      {/* HEADER */}
      <h1 className="text-2xl font-bold">{safe.personal_info?.name}</h1>
      <p>{safe.personal_info?.email} • {safe.personal_info?.phone} • {safe.personal_info?.location}</p>

      {/* SUMMARY */}
      {safe.professional_summary && (
        <>
          <h2 className="mt-4 font-semibold">Summary</h2>
          <p>{safe.professional_summary}</p>
        </>
      )}

      {/* EXPERIENCE */}
      {safe.experience.length > 0 && (
        <>
          <h2 className="mt-4 font-semibold">Experience</h2>

          {safe.experience.map((exp) => (
            <div key={exp.id} className="mb-3">

              <p className="font-semibold">
                {exp.role}
              </p>

              <p>
                {exp.company}
                {exp.location && ` • ${exp.location}`}
              </p>

              <p className="text-sm text-gray-500">
                {formatDate(exp.start_date)} - {exp.current ? 'Present' : formatDate(exp.end_date)}
              </p>

              {exp.description && (
                <p className="text-sm">{exp.description}</p>
              )}

            </div>
          ))}
        </>
      )}

    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// MAIN BUILDER
// ─────────────────────────────────────────────────────────────

const ResumeBuilder = () => {
  const { resumeId } = useParams();

  const [resumeData, setResumeData] = useState(DEFAULT_RESUME_DATA);
  const saveTimer = useRef(null);

  // LOAD
  useEffect(() => {
    if (!resumeId) return;

    const saved = localStorage.getItem(STORAGE_KEY(resumeId));

    if (saved) {
      const parsed = JSON.parse(saved);

      setResumeData({
        ...DEFAULT_RESUME_DATA,
        ...parsed,
        experience: parsed.experience || [],
        id: resumeId,
      });
    }
  }, [resumeId]);

  // SAVE
  useEffect(() => {
    if (!resumeId) return;

    clearTimeout(saveTimer.current);

    saveTimer.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY(resumeId), JSON.stringify(resumeData));
    }, 500);

    return () => clearTimeout(saveTimer.current);
  }, [resumeData, resumeId]);

  return (
    <div className="grid grid-cols-2 gap-4 p-4">

      <div className="border p-4">
        <input
          placeholder="Title"
          value={resumeData.title || ''}
          onChange={(e) => setResumeData((p) => ({ ...p, title: e.target.value }))}
        />

        <PersonalinfoForm data={resumeData} onChange={setResumeData} />

        <textarea
          placeholder="Summary"
          value={resumeData.professional_summary || ''}
          onChange={(e) => setResumeData((p) => ({ ...p, professional_summary: e.target.value }))}
        />

        <ExperienceForm data={resumeData} onChange={setResumeData} />

        <button onClick={() => window.print()} className="mt-4">Export PDF</button>
      </div>

      <div className="border">
        <ResumePreview data={resumeData} />
      </div>

    </div>
  );
};

export default ResumeBuilder;

// ─────────────────────────────────────────────────────────────
// PRINT CSS
// ─────────────────────────────────────────────────────────────

/*
@media print {
  body * { visibility: hidden; }

  .print-area, .print-area * {
    visibility: visible;
  }

  .print-area {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
  }
}
*/
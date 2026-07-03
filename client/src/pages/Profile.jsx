import React, { useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { toast } from 'react-hot-toast' // or your preferred toast lib

const SKILL_SUGGESTIONS = [
  'React', 'Node.js', 'Python', 'UI/UX Design', 'Figma', 'TypeScript',
  'GraphQL', 'AWS', 'Docker', 'Product Management', 'Data Analysis', 'SEO',
]

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship']
const WORK_PREFS = ['Remote', 'Hybrid', 'On-site']
const AVAILABILITY = ['Immediate', '2 weeks', '1 month', '3+ months']

export default function Profile() {
  const { user, isLoaded } = useUser()

  const [form, setForm] = useState({
    firstName:   user?.firstName || '',
    lastName:    user?.lastName  || '',
    headline:    user?.publicMetadata?.headline    || '',
    about:       user?.publicMetadata?.about       || '',
    location:    user?.publicMetadata?.location    || '',
    phone:       user?.publicMetadata?.phone       || '',
    jobType:     user?.publicMetadata?.jobType     || '',
    workPref:    user?.publicMetadata?.workPref    || '',
    salaryMin:   user?.publicMetadata?.salaryMin   || '',
    salaryMax:   user?.publicMetadata?.salaryMax   || '',
    availability:user?.publicMetadata?.availability|| '',
    linkedin:    user?.publicMetadata?.linkedin    || '',
    github:      user?.publicMetadata?.github      || '',
    portfolio:   user?.publicMetadata?.portfolio   || '',
  })

  const [skills, setSkills] = useState(
    user?.publicMetadata?.skills || []
  )
  const [skillInput, setSkillInput] = useState('')
  const [saving, setSaving] = useState(false)

  if (!isLoaded) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const addSkill = (skill) => {
    const s = skill.trim()
    if (s && !skills.includes(s)) setSkills(prev => [...prev, s])
    setSkillInput('')
  }

  const removeSkill = (s) => setSkills(prev => prev.filter(x => x !== s))

  const handleSkillKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSkill(skillInput)
    }
  }

  // Completeness score
  const fields = [
    form.firstName, form.lastName, form.headline, form.about,
    form.location, form.phone, skills.length > 0,
    form.jobType, form.linkedin,
  ]
  const filled = fields.filter(Boolean).length
  const pct = Math.round((filled / fields.length) * 100)

  const completedSteps = [
    { label: 'Basic info',   done: !!(form.firstName && form.lastName) },
    { label: 'Contact',      done: !!(form.location && form.phone) },
    { label: 'Skills',       done: skills.length > 0 },
    { label: 'Work history', done: !!(form.jobType) },
    { label: 'Social links', done: !!(form.linkedin || form.github || form.portfolio) },
  ]

  const handleSave = async () => {
    setSaving(true)
    try {
      await user.update({
        firstName: form.firstName,
        lastName:  form.lastName,
      })
      await user.update({
        unsafeMetadata: {
          headline:    form.headline,
          about:       form.about,
          location:    form.location,
          phone:       form.phone,
          skills,
          jobType:     form.jobType,
          workPref:    form.workPref,
          salaryMin:   form.salaryMin,
          salaryMax:   form.salaryMax,
          availability:form.availability,
          linkedin:    form.linkedin,
          github:      form.github,
          portfolio:   form.portfolio,
        }
      })
      toast.success('Profile saved!')
    } catch (err) {
      toast.error('Something went wrong.')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 md:px-10">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My profile</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Tell us about yourself so we can personalise your experience
            </p>
          </div>
          <SaveButton saving={saving} onClick={handleSave} />
        </div>

        {/* Completeness bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-5">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-slate-500">Profile completeness</span>
            <span className="text-sm font-semibold text-green-600">{pct}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {completedSteps.map(({ label, done }) => (
              <span key={label} className={`text-xs ${done ? 'text-green-600' : 'text-slate-400'}`}>
                {done ? '✓' : '○'} {label}
              </span>
            ))}
          </div>
        </div>

        {/* ── Basic Info ── */}
        <Section title="Basic information">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-5">
            <div className="relative">
              {user.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt="avatar"
                  className="w-20 h-20 rounded-full object-cover border-2 border-green-300"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center text-white text-2xl font-bold">
                  {form.firstName?.[0]}{form.lastName?.[0]}
                </div>
              )}
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-slate-50 transition">
                <PencilIcon />
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-800">{user.fullName}</p>
              <p className="text-xs text-slate-500">{user.primaryEmailAddress?.emailAddress}</p>
              <span className="text-[10px] bg-green-50 text-green-700 px-2.5 py-0.5 rounded-full font-medium mt-1 inline-block">
                Pro plan
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <Field label="First name">
              <input
                value={form.firstName}
                onChange={set('firstName')}
                placeholder="Jane"
                className={input}
              />
            </Field>
            <Field label="Last name">
              <input
                value={form.lastName}
                onChange={set('lastName')}
                placeholder="Doe"
                className={input}
              />
            </Field>
          </div>

          <Field label="Professional headline" className="mb-4">
            <input
              value={form.headline}
              onChange={set('headline')}
              placeholder="e.g. Senior Product Designer · Open to work"
              className={input}
            />
          </Field>

          <Field label="About me" className="mb-4">
            <textarea
              value={form.about}
              onChange={set('about')}
              rows={4}
              placeholder="Tell employers a bit about yourself, your strengths, and what you're looking for..."
              className={`${input} resize-none leading-relaxed`}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Location">
              <input
                value={form.location}
                onChange={set('location')}
                placeholder="City, Country"
                className={input}
              />
            </Field>
            <Field label="Phone number">
              <input
                value={form.phone}
                onChange={set('phone')}
                placeholder="+1 (555) 000-0000"
                className={input}
              />
            </Field>
          </div>
        </Section>

        {/* ── Skills ── */}
        <Section title="Skills">
          <div className="flex flex-wrap gap-2 mb-3">
            {skills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 text-xs font-medium px-3 py-1 rounded-full"
              >
                {s}
                <button
                  onClick={() => removeSkill(s)}
                  className="text-green-600 hover:text-green-900 leading-none text-sm"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="relative">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKey}
              placeholder="Type a skill and press Enter..."
              className={input}
            />
            {skillInput.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded-xl mt-1 py-1 z-10">
                {SKILL_SUGGESTIONS
                  .filter(s =>
                    s.toLowerCase().includes(skillInput.toLowerCase()) &&
                    !skills.includes(s)
                  )
                  .slice(0, 5)
                  .map(s => (
                    <button
                      key={s}
                      onClick={() => addSkill(s)}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                    >
                      {s}
                    </button>
                  ))
                }
              </div>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-2">Press Enter or comma to add a skill</p>
        </Section>

        {/* ── Career Preferences ── */}
        <Section title="Career preferences">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <Field label="Job type">
              <select value={form.jobType} onChange={set('jobType')} className={input}>
                <option value="">Select...</option>
                {JOB_TYPES.map(j => <option key={j}>{j}</option>)}
              </select>
            </Field>
            <Field label="Work preference">
              <select value={form.workPref} onChange={set('workPref')} className={input}>
                <option value="">Select...</option>
                {WORK_PREFS.map(w => <option key={w}>{w}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <Field label="Min salary ($/yr)">
              <input
                type="number"
                value={form.salaryMin}
                onChange={set('salaryMin')}
                placeholder="80,000"
                className={input}
              />
            </Field>
            <Field label="Max salary ($/yr)">
              <input
                type="number"
                value={form.salaryMax}
                onChange={set('salaryMax')}
                placeholder="120,000"
                className={input}
              />
            </Field>
          </div>

          <Field label="Availability">
            <select value={form.availability} onChange={set('availability')} className={input}>
              <option value="">Select...</option>
              {AVAILABILITY.map(a => <option key={a}>{a}</option>)}
            </select>
          </Field>
        </Section>

        {/* ── Social Links ── */}
        <Section title="Social links">
          <div className="flex flex-col gap-3">
            <SocialField
              icon={<LinkedInIcon />}
              bg="bg-blue-50"
              value={form.linkedin}
              onChange={set('linkedin')}
              placeholder="linkedin.com/in/yourname"
            />
            <SocialField
              icon={<GitHubIcon />}
              bg="bg-slate-100"
              value={form.github}
              onChange={set('github')}
              placeholder="github.com/yourname"
            />
            <SocialField
              icon={<GlobeIcon />}
              bg="bg-purple-50"
              value={form.portfolio}
              onChange={set('portfolio')}
              placeholder="yourportfolio.com"
            />
          </div>
        </Section>

        {/* Footer buttons */}
        <div className="flex justify-end gap-3 mt-2 mb-10">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-full text-sm hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <SaveButton saving={saving} onClick={handleSave} />
        </div>

      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────

const input = `w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800
  bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-400
  focus:border-transparent transition placeholder:text-slate-400`

function Section({ title, children }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-4">
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-4">
        {title}
      </p>
      {children}
    </div>
  )
}

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-xs text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function SocialField({ icon, bg, value, onChange, placeholder }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
        {icon}
      </div>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={input}
      />
    </div>
  )
}

function SaveButton({ saving, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="flex items-center gap-2 bg-green-500 hover:bg-green-600 active:scale-95
        disabled:opacity-60 transition-all text-white px-7 py-2.5 rounded-full text-sm font-semibold"
    >
      {saving ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Saving...
        </>
      ) : 'Save changes'}
    </button>
  )
}

// ── Icons ──────────────────────────────────────────────────

const PencilIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5">
    <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/>
  </svg>
)

const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#185FA5" strokeWidth="2">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
  </svg>
)

const GitHubIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
  </svg>
)

const GlobeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9333ea" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
)
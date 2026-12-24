'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Lock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  COLLEGE_DEGREE_SUGGESTIONS,
  COUNTRY_CODES,
  INDIAN_LANGUAGE_SUGGESTIONS,
  INDIAN_STATES_AND_UTS,
  LANGUAGE_PROFICIENCY_LEVELS,
  SCHOOL_DEGREE_SUGGESTIONS,
  SKILL_SUGGESTIONS,
  TARGET_ROLE_SUGGESTIONS,
} from '@/lib/data/india';
import {
  EXPERIENCE_LEVEL_OPTIONS,
  type ExperienceLevel,
  type ResumeData,
} from '@/lib/schemas/resume';
import { cn } from '@/lib/utils';

export type BuilderStepId =
  | 'target'
  | 'basics'
  | 'education'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'extras';

export interface BuilderStepMeta {
  id: BuilderStepId;
  label: string;
  shortLabel: string;
  hint: string;
  optional?: boolean;
}

export const BUILDER_STEPS: readonly BuilderStepMeta[] = [
  {
    id: 'target',
    label: 'Target Context',
    shortLabel: 'Target',
    hint: 'Tell FirstCV what role and stage you are applying for so sections order automatically and your summary stays aligned.',
  },
  {
    id: 'basics',
    label: 'Header & Contact',
    shortLabel: 'Header',
    hint: 'Stored only in your browser localStorage. Zero accounts, zero servers.',
  },
  {
    id: 'education',
    label: 'Education',
    shortLabel: 'Education',
    hint: 'School, college, or university. Add stream, years, grade with scale, and relevant coursework.',
  },
  {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    hint: 'Rough 1–2 lines are enough — FirstCV automatically formats them into crisp action-verb bullets.',
  },
  {
    id: 'experience',
    label: 'Experience / Internships',
    shortLabel: 'Experience',
    hint: 'Role, company, dates, and rough notes. No experience yet? Skip straight ahead.',
  },
  {
    id: 'skills',
    label: 'Skills & Languages',
    shortLabel: 'Skills',
    hint: 'Paste comma-separated raw skills or tap chips. FirstCV groups them cleanly into Technical, Tools & Soft skills.',
  },
  {
    id: 'extras',
    label: 'Extras (optional)',
    shortLabel: 'Extras',
    hint: 'Certifications, hackathons, awards, clubs, school activities, or custom sections.',
    optional: true,
  },
] as const;

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function moveItem<T>(arr: T[], index: number, delta: -1 | 1): T[] {
  const next = [...arr];
  const target = index + delta;
  if (target < 0 || target >= next.length) return arr;
  const [item] = next.splice(index, 1);
  if (item === undefined) return arr;
  next.splice(target, 0, item);
  return next;
}

const inputCls =
  'min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-black/5 px-3.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)]/65 focus:border-[#FF6A1A] focus:outline-none';
const textareaCls =
  'w-full rounded-xl border border-[var(--border-strong)] bg-black/5 px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)]/65 focus:border-[#FF6A1A] focus:outline-none';
const labelCls = 'mb-1 block text-xs font-semibold text-[var(--fg)]';

function parseRawSkills(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function BuilderStepEditor({
  stepId,
  data,
  jobDescription,
  onDataChange,
  onJobDescriptionChange,
}: {
  stepId: BuilderStepId;
  data: ResumeData;
  jobDescription: string;
  onDataChange: (next: ResumeData) => void;
  onJobDescriptionChange: (jd: string) => void;
}) {
  const [skillInputs, setSkillInputs] = useState<Record<string, string>>({});
  const [newGroupName, setNewGroupName] = useState('');
  const [newCustomSectionTitle, setNewCustomSectionTitle] = useState('');
  const [customLang, setCustomLang] = useState('');

  /* ---------- STEP 1: TARGET CONTEXT ---------- */
  if (stepId === 'target') {
    const selectedLevel: ExperienceLevel = data.experienceLevel ?? 'student_fresher';
    return (
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-2xl border border-[#FF6A1A]/30 bg-[#FF6A1A]/10 p-3.5 text-xs leading-relaxed text-[var(--fg)]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6A1A]" aria-hidden="true" />
          <p>
            <strong>Rough notes in, ATS-ready template out.</strong> No sign-in and no API keys
            needed. Everything formats instantaneously inside your browser into clean,
            single-column A4 templates with a transparent 0–100 ATS formatting checklist.
          </p>
        </div>

        <div className="space-y-2.5">
          <label htmlFor="f-targetRole" className={labelCls}>
            Target job title or goal
          </label>
          <input
            id="f-targetRole"
            value={data.targetRole ?? ''}
            onChange={(e) => onDataChange({ ...data, targetRole: e.target.value })}
            placeholder="e.g. Frontend Developer Intern, Junior Python Developer"
            className={inputCls}
          />
          <div className="flex flex-wrap gap-1.5">
            {TARGET_ROLE_SUGGESTIONS.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => onDataChange({ ...data, targetRole: role })}
                className={cn(
                  'cursor-pointer rounded-full border px-2.5 py-1 text-[11px] transition-colors',
                  data.targetRole === role
                    ? 'border-[#FF6A1A] bg-[#FF6A1A]/15 font-semibold text-[var(--accent-text)]'
                    : 'border-[var(--border)] text-[var(--fg-muted)] hover:border-[#FF6A1A]/60 hover:text-[var(--fg)]',
                )}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className={labelCls}>Experience level</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {EXPERIENCE_LEVEL_OPTIONS.map((opt) => {
              const active = selectedLevel === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onDataChange({
                      ...data,
                      experienceLevel: opt.value,
                      noExperienceYet: opt.prioritizesEducation,
                    })
                  }
                  className={cn(
                    'flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 text-left transition-colors',
                    active
                      ? 'border-[#FF6A1A] bg-[#FF6A1A]/12'
                      : 'border-[var(--border)] bg-black/5 hover:border-[var(--border-strong)]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--fg)]">{opt.label}</span>
                    {active ? (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FF6A1A] text-[#0B0B0F]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--fg-muted)]">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="f-jd" className={labelCls}>
            Job description (optional)
          </label>
          <textarea
            id="f-jd"
            rows={5}
            maxLength={6000}
            value={jobDescription}
            onChange={(e) => onJobDescriptionChange(e.target.value)}
            placeholder="Paste a job posting or internship description here so the AI can extract matching keywords and highlight any real skill gaps."
            className={textareaCls}
          />
          <p className="text-right text-[11px] text-[var(--fg-muted)]">
            {jobDescription.length} / 6000 characters · We never add skills you didn&apos;t list.
          </p>
        </div>
      </div>
    );
  }

  /* ---------- STEP 2: HEADER / CONTACT (PII KEPT PRIVATE) ---------- */
  if (stepId === 'basics') {
    const b = data.basics;
    const setBasics = (patch: Partial<ResumeData['basics']>) =>
      onDataChange({ ...data, basics: { ...b, ...patch } });

    return (
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF6A1A]/30 bg-[#FF6A1A]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--fg)]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6A1A]" aria-hidden="true" />
          <p>
            <strong>100% browser-local &amp; private:</strong> Your name, email, phone, location,
            and links stay strictly inside your browser&apos;s local storage — nothing is uploaded
            to any server or third-party API. We also skip date of birth, photo, gender, caste,
            religion, parents&apos; names, and ID numbers.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="f-fullName" className={labelCls}>
              Full name *
            </label>
            <input
              id="f-fullName"
              value={b.fullName}
              onChange={(e) => setBasics({ fullName: e.target.value })}
              placeholder="e.g. Ananya Rao"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="f-email" className={labelCls}>
              Email address *
            </label>
            <input
              id="f-email"
              type="email"
              value={b.email}
              onChange={(e) => setBasics({ email: e.target.value })}
              placeholder="name@example.com"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="f-phone" className={labelCls}>
              Phone number *
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Country code"
                value={b.countryCode}
                onChange={(e) => setBasics({ countryCode: e.target.value })}
                className="min-h-[44px] w-28 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2 text-xs text-[var(--fg)] focus:border-[#FF6A1A] focus:outline-none"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                id="f-phone"
                type="tel"
                value={b.phone}
                onChange={(e) => setBasics({ phone: e.target.value })}
                placeholder="98765 43210"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="f-city" className={labelCls}>
              City *
            </label>
            <input
              id="f-city"
              value={b.city}
              onChange={(e) => setBasics({ city: e.target.value })}
              placeholder="e.g. Chennai"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="f-state" className={labelCls}>
              State / Union Territory *
            </label>
            <select
              id="f-state"
              value={b.state}
              onChange={(e) => setBasics({ state: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--fg)] focus:border-[#FF6A1A] focus:outline-none"
            >
              <option value="">Select state or UT</option>
              {INDIAN_STATES_AND_UTS.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-linkedin" className={labelCls}>
              LinkedIn URL (optional)
            </label>
            <input
              id="f-linkedin"
              value={b.linkedin}
              onChange={(e) => setBasics({ linkedin: e.target.value })}
              placeholder="https://linkedin.com/in/your-handle"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="f-github" className={labelCls}>
              GitHub URL (optional)
            </label>
            <input
              id="f-github"
              value={b.github}
              onChange={(e) => setBasics({ github: e.target.value })}
              placeholder="https://github.com/your-handle"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="f-portfolio" className={labelCls}>
              Portfolio / Website URL (optional)
            </label>
            <input
              id="f-portfolio"
              value={b.portfolio}
              onChange={(e) => setBasics({ portfolio: e.target.value })}
              placeholder="https://your-portfolio.example"
              className={inputCls}
            />
          </div>
        </div>
      </div>
    );
  }

  /* ---------- STEP 3: EDUCATION ---------- */
  if (stepId === 'education') {
    const isSchool = data.experienceLevel === 'school_student';
    const degreeChips = isSchool ? SCHOOL_DEGREE_SUGGESTIONS : [...COLLEGE_DEGREE_SUGGESTIONS, 'Class 12 (HSC / CBSE)'];
    const updateEntry = (idx: number, patch: Partial<ResumeData['education'][number]>) => {
      const next = [...data.education];
      next[idx] = { ...next[idx]!, ...patch };
      onDataChange({ ...data, education: next });
    };

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() =>
            onDataChange({
              ...data,
              education: [
                ...data.education,
                {
                  id: makeId('edu'),
                  institution: '',
                  degree: '',
                  field: '',
                  startDate: '',
                  endDate: '',
                  grade: '',
                  coursework: '',
                  highlights: [],
                },
              ],
            })
          }
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#FF6A1A] px-4 text-xs font-bold text-[#0B0B0F]"
        >
          <Plus className="h-4 w-4" />
          Add school / college
        </button>

        {data.education.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--fg-muted)]">
            {isSchool
              ? 'Add your current school (Class 10, 11, or 12) and stream such as Computer Science or Science.'
              : 'Add your college degree, diploma, or Class 12 school.'}
          </p>
        ) : null}

        {data.education.map((edu, idx) => (
          <div key={edu.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[var(--fg)]">
                Education #{idx + 1} {edu.institution ? `· ${edu.institution}` : ''}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Move education up"
                  disabled={idx === 0}
                  onClick={() => onDataChange({ ...data, education: moveItem(data.education, idx, -1) })}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move education down"
                  disabled={idx === data.education.length - 1}
                  onClick={() => onDataChange({ ...data, education: moveItem(data.education, idx, 1) })}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remove education"
                  onClick={() =>
                    onDataChange({ ...data, education: data.education.filter((_, i) => i !== idx) })
                  }
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>Institution (School / College) *</label>
                <input
                  value={edu.institution}
                  onChange={(e) => updateEntry(idx, { institution: e.target.value })}
                  placeholder={isSchool ? 'e.g. Kendriya Vidyalaya, Chennai' : 'College or university name'}
                  className={inputCls}
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className={labelCls}>Degree / Class (optional if school)</label>
                <input
                  value={edu.degree}
                  onChange={(e) => updateEntry(idx, { degree: e.target.value })}
                  placeholder={isSchool ? 'e.g. Class 12 (HSC / CBSE)' : 'e.g. B.E., B.Tech, BCA, Class 12'}
                  className={inputCls}
                />
                <div className="flex flex-wrap gap-1.5">
                  {degreeChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => updateEntry(idx, { degree: chip })}
                      className="cursor-pointer rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)] hover:border-[#FF6A1A]/60 hover:text-[var(--fg)]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={labelCls}>Stream / Field / Branch *</label>
                <input
                  value={edu.field}
                  onChange={(e) => updateEntry(idx, { field: e.target.value })}
                  placeholder="e.g. Computer Science, Science (PCM), Commerce"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Start year *</label>
                <input
                  value={edu.startDate}
                  onChange={(e) => updateEntry(idx, { startDate: e.target.value })}
                  placeholder="2024"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>End year / Expected *</label>
                <input
                  value={edu.endDate}
                  onChange={(e) => updateEntry(idx, { endDate: e.target.value })}
                  placeholder="2026 (or Expected 2027)"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>GPA / Percentage with scale (optional)</label>
                <input
                  value={edu.grade}
                  onChange={(e) => updateEntry(idx, { grade: e.target.value })}
                  placeholder="e.g. 8.5/10, 339/500, or 86%"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Relevant coursework / subjects (optional)</label>
                <input
                  value={edu.coursework ?? ''}
                  onChange={(e) => updateEntry(idx, { coursework: e.target.value })}
                  placeholder="e.g. Data Structures, DBMS, Python, Maths"
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* ---------- STEP 4: PROJECTS ---------- */
  if (stepId === 'projects') {
    const updateEntry = (idx: number, patch: Partial<ResumeData['projects'][number]>) => {
      const next = [...data.projects];
      next[idx] = { ...next[idx]!, ...patch };
      onDataChange({ ...data, projects: next });
    };

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() =>
            onDataChange({
              ...data,
              projects: [
                ...data.projects,
                {
                  id: makeId('proj'),
                  title: '',
                  techStack: '',
                  description: '',
                  impact: '',
                  link: '',
                  startDate: '',
                  endDate: '',
                  bullets: [],
                },
              ],
            })
          }
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#FF6A1A] px-4 text-xs font-bold text-[#0B0B0F]"
        >
          <Plus className="h-4 w-4" />
          Add project
        </button>

        {data.projects.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-strong)] p-6 text-center text-sm text-[var(--fg-muted)]">
            Add 1 to 3 school, college, hackathon, or personal projects. Write rough notes — our AI
            turns them into clean, human-sounding resume bullets.
          </p>
        ) : null}

        {data.projects.map((proj, idx) => (
          <div key={proj.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[var(--fg)]">
                Project #{idx + 1} {proj.title ? `· ${proj.title}` : ''}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Move project up"
                  disabled={idx === 0}
                  onClick={() => onDataChange({ ...data, projects: moveItem(data.projects, idx, -1) })}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move project down"
                  disabled={idx === data.projects.length - 1}
                  onClick={() => onDataChange({ ...data, projects: moveItem(data.projects, idx, 1) })}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remove project"
                  onClick={() =>
                    onDataChange({ ...data, projects: data.projects.filter((_, i) => i !== idx) })
                  }
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Project title *</label>
                <input
                  value={proj.title}
                  onChange={(e) => updateEntry(idx, { title: e.target.value })}
                  placeholder="e.g. Campus Study Notes Hub"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Tech stack / tools *</label>
                <input
                  value={proj.techStack}
                  onChange={(e) => updateEntry(idx, { techStack: e.target.value })}
                  placeholder="e.g. HTML, CSS, JavaScript, Git"
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>What it does (rough 1–2 lines) *</label>
                <textarea
                  rows={3}
                  value={proj.description || proj.bullets.join('\n')}
                  onChange={(e) => updateEntry(idx, { description: e.target.value, bullets: [] })}
                  placeholder="Rough notes are fine — e.g. made a website for classmates to search notes by subject and download pdfs"
                  className={textareaCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Impact or metrics (optional)</label>
                <input
                  value={proj.impact ?? ''}
                  onChange={(e) => updateEntry(idx, { impact: e.target.value })}
                  placeholder="e.g. Used by 100+ students, cut page load time by 40% (real numbers only)"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Live / GitHub link (optional)</label>
                <input
                  value={proj.link}
                  onChange={(e) => updateEntry(idx, { link: e.target.value })}
                  placeholder="https://github.com/..."
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Start</label>
                  <input
                    value={proj.startDate}
                    onChange={(e) => updateEntry(idx, { startDate: e.target.value })}
                    placeholder="Jan 2025"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>End</label>
                  <input
                    value={proj.endDate}
                    onChange={(e) => updateEntry(idx, { endDate: e.target.value })}
                    placeholder="Apr 2025"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* ---------- STEP 5: EXPERIENCE / INTERNSHIPS ---------- */
  if (stepId === 'experience') {
    const updateEntry = (idx: number, patch: Partial<ResumeData['experience'][number]>) => {
      const next = [...data.experience];
      next[idx] = { ...next[idx]!, ...patch };
      onDataChange({ ...data, experience: next });
    };

    return (
      <div className="space-y-4">
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#FF6A1A]/35 bg-[#FF6A1A]/10 p-3.5 text-sm">
          <input
            type="checkbox"
            checked={data.noExperienceYet}
            onChange={(e) => onDataChange({ ...data, noExperienceYet: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[#FF6A1A]"
          />
          <span>
            <strong className="block text-[var(--fg)]">
              No work experience yet? That&apos;s totally okay!
            </strong>
            <span className="text-xs text-[var(--fg-muted)]">
              Education, Projects, Skills, and Extras automatically lead your resume.
            </span>
          </span>
        </label>

        <button
          type="button"
          onClick={() =>
            onDataChange({
              ...data,
              noExperienceYet: false,
              experience: [
                ...data.experience,
                {
                  id: makeId('exp'),
                  company: '',
                  role: '',
                  location: '',
                  startDate: '',
                  endDate: '',
                  isCurrent: false,
                  notes: '',
                  achievements: '',
                  bullets: [],
                },
              ],
            })
          }
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#FF6A1A] px-4 text-xs font-bold text-[#0B0B0F]"
        >
          <Plus className="h-4 w-4" />
          Add internship / job
        </button>

        {data.experience.map((exp, idx) => (
          <div key={exp.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[var(--fg)]">
                Role #{idx + 1} {exp.company ? `· ${exp.company}` : ''}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Move role up"
                  disabled={idx === 0}
                  onClick={() => onDataChange({ ...data, experience: moveItem(data.experience, idx, -1) })}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move role down"
                  disabled={idx === data.experience.length - 1}
                  onClick={() => onDataChange({ ...data, experience: moveItem(data.experience, idx, 1) })}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remove role"
                  onClick={() =>
                    onDataChange({ ...data, experience: data.experience.filter((_, i) => i !== idx) })
                  }
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Role *</label>
                <input
                  value={exp.role}
                  onChange={(e) => updateEntry(idx, { role: e.target.value })}
                  placeholder="e.g. Web Development Intern"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Company / Organisation *</label>
                <input
                  value={exp.company}
                  onChange={(e) => updateEntry(idx, { company: e.target.value })}
                  placeholder="Organisation name"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Location / Remote (optional)</label>
                <input
                  value={exp.location}
                  onChange={(e) => updateEntry(idx, { location: e.target.value })}
                  placeholder="Remote / Bengaluru"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Start *</label>
                  <input
                    value={exp.startDate}
                    onChange={(e) => updateEntry(idx, { startDate: e.target.value })}
                    placeholder="Jan 2025"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>End *</label>
                  <input
                    value={exp.isCurrent ? 'Present' : exp.endDate}
                    disabled={exp.isCurrent}
                    onChange={(e) => updateEntry(idx, { endDate: e.target.value })}
                    placeholder="Jun 2025"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--fg-muted)]">
              <input
                type="checkbox"
                checked={exp.isCurrent}
                onChange={(e) =>
                  updateEntry(idx, {
                    isCurrent: e.target.checked,
                    endDate: e.target.checked ? 'Present' : '',
                  })
                }
                className="h-4 w-4 accent-[#FF6A1A]"
              />
              I currently work here
            </label>

            <div>
              <label className={labelCls}>Rough notes on tasks *</label>
              <textarea
                rows={3}
                value={exp.notes || exp.bullets.join('\n')}
                onChange={(e) => updateEntry(idx, { notes: e.target.value, bullets: [] })}
                placeholder="Type plain rough notes — e.g. fixed ui bugs on mobile, updated docs, worked with designer to make signup page"
                className={textareaCls}
              />
            </div>

            <div>
              <label className={labelCls}>Key achievements or numbers (optional)</label>
              <textarea
                rows={2}
                value={exp.achievements ?? ''}
                onChange={(e) => updateEntry(idx, { achievements: e.target.value })}
                placeholder="e.g. Resolved 20+ UI bugs, reduced onboarding steps from 5 to 3 (real facts only)"
                className={textareaCls}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* ---------- STEP 6: SKILLS & LANGUAGES ---------- */
  if (stepId === 'skills') {
    const addSkillsToGroup = (groupId: string, rawInput: string) => {
      const items = parseRawSkills(rawInput);
      if (items.length === 0) return;
      onDataChange({
        ...data,
        skills: data.skills.map((g) => {
          if (g.id !== groupId) return g;
          const next = [...g.items];
          for (const skill of items) {
            if (!next.some((existing) => existing.toLowerCase() === skill.toLowerCase())) {
              next.push(skill);
            }
          }
          return { ...g, items: next };
        }),
      });
    };

    const addLanguage = (name: string) => {
      const clean = name.trim();
      if (!clean || data.languages.some((l) => l.name.toLowerCase() === clean.toLowerCase())) return;
      onDataChange({
        ...data,
        languages: [...data.languages, { id: makeId('lang'), name: clean, proficiency: 'Professional' }],
      });
    };

    return (
      <div className="space-y-6">
        <div className="space-y-4">
          {data.skills.map((group) => {
            const suggestions = SKILL_SUGGESTIONS[group.name] ?? [];
            const inputVal = skillInputs[group.id] ?? '';
            return (
              <div key={group.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={group.name}
                    aria-label="Skill group name"
                    onChange={(e) =>
                      onDataChange({
                        ...data,
                        skills: data.skills.map((g) =>
                          g.id === group.id ? { ...g, name: e.target.value } : g,
                        ),
                      })
                    }
                    className="max-w-[200px] rounded-lg border border-transparent bg-transparent px-1 text-sm font-bold text-[var(--fg)] focus:border-[#FF6A1A] focus:outline-none"
                  />
                  {data.skills.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove ${group.name} group`}
                      onClick={() =>
                        onDataChange({
                          ...data,
                          skills: data.skills.filter((g) => g.id !== group.id),
                        })
                      }
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                {group.items.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6A1A]/18 px-3 py-1 text-xs font-semibold text-[var(--accent-text)]"
                      >
                        {item}
                        <button
                          type="button"
                          aria-label={`Remove ${item}`}
                          onClick={() =>
                            onDataChange({
                              ...data,
                              skills: data.skills.map((g) =>
                                g.id === group.id
                                  ? { ...g, items: g.items.filter((i) => i !== item) }
                                  : g,
                              ),
                            })
                          }
                          className="cursor-pointer opacity-75 hover:opacity-100"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addSkillsToGroup(group.id, inputVal);
                    setSkillInputs((prev) => ({ ...prev, [group.id]: '' }));
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={inputVal}
                    onChange={(e) => setSkillInputs((prev) => ({ ...prev, [group.id]: e.target.value }))}
                    placeholder="Type one or paste comma-separated (e.g. HTML, CSS, JS)"
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] shrink-0 cursor-pointer rounded-xl border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--fg)] hover:border-[#FF6A1A]"
                  >
                    Add
                  </button>
                </form>

                {suggestions.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {suggestions
                      .filter((s) => !group.items.includes(s))
                      .slice(0, 12)
                      .map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => addSkillsToGroup(group.id, s)}
                          className="cursor-pointer rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--fg-muted)] hover:border-[#FF6A1A]/60 hover:text-[var(--fg)]"
                        >
                          + {s}
                        </button>
                      ))}
                  </div>
                ) : null}
              </div>
            );
          })}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newGroupName.trim()) return;
              onDataChange({
                ...data,
                skills: [...data.skills, { id: makeId('sg'), name: newGroupName.trim(), items: [] }],
              });
              setNewGroupName('');
            }}
            className="flex gap-2"
          >
            <input
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Optional custom group (e.g. Frameworks, Cloud)"
              className={inputCls}
            />
            <button
              type="submit"
              className="min-h-[44px] shrink-0 cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 text-xs font-bold text-[var(--fg)]"
            >
              Add group
            </button>
          </form>
        </div>

        {/* Spoken Languages */}
        <div className="space-y-3 border-t border-[var(--border)] pt-5">
          <div>
            <h3 className="text-sm font-bold text-[var(--fg)]">Spoken Languages (optional)</h3>
            <p className="text-xs text-[var(--fg-muted)]">Add languages you can read, write, or speak.</p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addLanguage(customLang);
              setCustomLang('');
            }}
            className="flex gap-2"
          >
            <input
              value={customLang}
              onChange={(e) => setCustomLang(e.target.value)}
              placeholder="Add a language (e.g. Tamil, Hindi, English)"
              className={inputCls}
            />
            <button
              type="submit"
              className="min-h-[44px] shrink-0 cursor-pointer rounded-xl bg-[#FF6A1A] px-4 text-xs font-bold text-[#0B0B0F]"
            >
              Add
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {INDIAN_LANGUAGE_SUGGESTIONS.filter(
              (lang) => !data.languages.some((l) => l.name.toLowerCase() === lang.toLowerCase()),
            )
              .slice(0, 12)
              .map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => addLanguage(lang)}
                  className="cursor-pointer rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--fg-muted)] hover:border-[#FF6A1A] hover:text-[var(--fg)]"
                >
                  + {lang}
                </button>
              ))}
          </div>

          <div className="space-y-2">
            {data.languages.map((lang, idx) => (
              <div key={lang.id} className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-black/5 p-3">
                <span className="flex-1 text-sm font-semibold text-[var(--fg)]">{lang.name}</span>
                <select
                  aria-label={`Proficiency for ${lang.name}`}
                  value={lang.proficiency}
                  onChange={(e) => {
                    const next = [...data.languages];
                    next[idx] = {
                      ...lang,
                      proficiency: e.target.value as ResumeData['languages'][number]['proficiency'],
                    };
                    onDataChange({ ...data, languages: next });
                  }}
                  className="min-h-[38px] rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2 text-xs text-[var(--fg)]"
                >
                  {LANGUAGE_PROFICIENCY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label={`Remove ${lang.name}`}
                  onClick={() =>
                    onDataChange({
                      ...data,
                      languages: data.languages.filter((_, i) => i !== idx),
                    })
                  }
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- STEP 7: EXTRAS (CERTIFICATES, AWARDS, CLUBS, CUSTOM) ---------- */
  return (
    <div className="space-y-7">
      {/* Certifications */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--fg)]">Certifications</h3>
            <p className="text-xs text-[var(--fg-muted)]">Courses, workshops, or verified certificates.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onDataChange({
                ...data,
                certifications: [
                  ...data.certifications,
                  { id: makeId('cert'), name: '', issuer: '', date: '', link: '' },
                ],
              })
            }
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--fg)] hover:border-[#FF6A1A]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        {data.certifications.map((c, idx) => (
          <div key={c.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
            <div className="flex justify-end">
              <button
                type="button"
                aria-label="Remove certificate"
                onClick={() =>
                  onDataChange({
                    ...data,
                    certifications: data.certifications.filter((_, i) => i !== idx),
                  })
                }
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>Certificate name</label>
                <input
                  value={c.name}
                  onChange={(e) => {
                    const next = [...data.certifications];
                    next[idx] = { ...c, name: e.target.value };
                    onDataChange({ ...data, certifications: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Issuer</label>
                <input
                  value={c.issuer}
                  onChange={(e) => {
                    const next = [...data.certifications];
                    next[idx] = { ...c, issuer: e.target.value };
                    onDataChange({ ...data, certifications: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Year / Date</label>
                <input
                  value={c.date}
                  placeholder="2025"
                  onChange={(e) => {
                    const next = [...data.certifications];
                    next[idx] = { ...c, date: e.target.value };
                    onDataChange({ ...data, certifications: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Credential link (optional)</label>
                <input
                  value={c.link}
                  placeholder="https://..."
                  onChange={(e) => {
                    const next = [...data.certifications];
                    next[idx] = { ...c, link: e.target.value };
                    onDataChange({ ...data, certifications: next });
                  }}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hackathons & Awards */}
      <div className="space-y-3 border-t border-[var(--border)] pt-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--fg)]">Hackathons, Awards &amp; Achievements</h3>
            <p className="text-xs text-[var(--fg-muted)]">Competitions, olympiads, scholarships, or ranks.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onDataChange({
                ...data,
                awards: [...data.awards, { id: makeId('awd'), title: '', issuer: '', date: '', description: '' }],
              })
            }
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--fg)] hover:border-[#FF6A1A]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        {data.awards.map((a, idx) => (
          <div key={a.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
            <div className="flex justify-end">
              <button
                type="button"
                aria-label="Remove award"
                onClick={() => onDataChange({ ...data, awards: data.awards.filter((_, i) => i !== idx) })}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>Title</label>
                <input
                  value={a.title}
                  onChange={(e) => {
                    const next = [...data.awards];
                    next[idx] = { ...a, title: e.target.value };
                    onDataChange({ ...data, awards: next });
                  }}
                  placeholder="e.g. Finalist, District Science Fair"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Event / Issuer</label>
                <input
                  value={a.issuer}
                  onChange={(e) => {
                    const next = [...data.awards];
                    next[idx] = { ...a, issuer: e.target.value };
                    onDataChange({ ...data, awards: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Year / Date</label>
                <input
                  value={a.date}
                  placeholder="2025"
                  onChange={(e) => {
                    const next = [...data.awards];
                    next[idx] = { ...a, date: e.target.value };
                    onDataChange({ ...data, awards: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Short note (optional)</label>
                <textarea
                  rows={2}
                  value={a.description}
                  onChange={(e) => {
                    const next = [...data.awards];
                    next[idx] = { ...a, description: e.target.value };
                    onDataChange({ ...data, awards: next });
                  }}
                  className={textareaCls}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Clubs, Volunteering & School Activities */}
      <div className="space-y-3 border-t border-[var(--border)] pt-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--fg)]">Clubs, Volunteering &amp; Activities</h3>
            <p className="text-xs text-[var(--fg-muted)]">Great for school students and freshers.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onDataChange({
                ...data,
                activities: [
                  ...data.activities,
                  { id: makeId('act'), organization: '', role: '', startDate: '', endDate: '', description: '' },
                ],
              })
            }
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-[var(--border-strong)] px-3 text-xs font-bold text-[var(--fg)] hover:border-[#FF6A1A]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        {data.activities.map((act, idx) => (
          <div key={act.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
            <div className="flex justify-end">
              <button
                type="button"
                aria-label="Remove activity"
                onClick={() =>
                  onDataChange({ ...data, activities: data.activities.filter((_, i) => i !== idx) })
                }
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Club / School Group</label>
                <input
                  value={act.organization}
                  onChange={(e) => {
                    const next = [...data.activities];
                    next[idx] = { ...act, organization: e.target.value };
                    onDataChange({ ...data, activities: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Role</label>
                <input
                  value={act.role}
                  onChange={(e) => {
                    const next = [...data.activities];
                    next[idx] = { ...act, role: e.target.value };
                    onDataChange({ ...data, activities: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Start</label>
                <input
                  value={act.startDate}
                  placeholder="2024"
                  onChange={(e) => {
                    const next = [...data.activities];
                    next[idx] = { ...act, startDate: e.target.value };
                    onDataChange({ ...data, activities: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>End</label>
                <input
                  value={act.endDate}
                  placeholder="Present"
                  onChange={(e) => {
                    const next = [...data.activities];
                    next[idx] = { ...act, endDate: e.target.value };
                    onDataChange({ ...data, activities: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>What you did</label>
                <textarea
                  rows={2}
                  value={act.description}
                  onChange={(e) => {
                    const next = [...data.activities];
                    next[idx] = { ...act, description: e.target.value };
                    onDataChange({ ...data, activities: next });
                  }}
                  className={textareaCls}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Section */}
      <div className="space-y-3 border-t border-[var(--border)] pt-5">
        <div>
          <h3 className="text-sm font-bold text-[var(--fg)]">Custom Section</h3>
          <p className="text-xs text-[var(--fg-muted)]">Add anything else (e.g. Publications, Sports, Olympiads).</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCustomSectionTitle.trim()) return;
            onDataChange({
              ...data,
              customSections: [
                ...data.customSections,
                {
                  id: makeId('cs'),
                  title: newCustomSectionTitle.trim(),
                  entries: [{ id: makeId('cse'), heading: '', subheading: '', date: '', bullets: [''] }],
                },
              ],
            });
            setNewCustomSectionTitle('');
          }}
          className="flex gap-2"
        >
          <input
            value={newCustomSectionTitle}
            onChange={(e) => setNewCustomSectionTitle(e.target.value)}
            placeholder="Section name (e.g. Publications, Sports)"
            className={inputCls}
          />
          <button
            type="submit"
            className="min-h-[44px] shrink-0 cursor-pointer rounded-xl border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--fg)] hover:border-[#FF6A1A]"
          >
            Add section
          </button>
        </form>

        {data.customSections.map((sec, sIdx) => (
          <div key={sec.id} className="space-y-3 rounded-2xl border border-[var(--border)] bg-black/5 p-4">
            <div className="flex items-center justify-between gap-2">
              <input
                value={sec.title}
                onChange={(e) => {
                  const next = [...data.customSections];
                  next[sIdx] = { ...sec, title: e.target.value };
                  onDataChange({ ...data, customSections: next });
                }}
                className="rounded border border-transparent bg-transparent px-1 text-sm font-bold text-[var(--fg)] focus:border-[#FF6A1A] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Remove custom section"
                onClick={() =>
                  onDataChange({
                    ...data,
                    customSections: data.customSections.filter((_, i) => i !== sIdx),
                  })
                }
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            {sec.entries.map((entry, eIdx) => (
              <div key={entry.id} className="space-y-2 rounded-xl border border-[var(--border)] p-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    value={entry.heading}
                    onChange={(e) => {
                      const next = [...data.customSections];
                      const entries = [...sec.entries];
                      entries[eIdx] = { ...entry, heading: e.target.value };
                      next[sIdx] = { ...sec, entries };
                      onDataChange({ ...data, customSections: next });
                    }}
                    placeholder="Title"
                    className={inputCls}
                  />
                  <input
                    value={entry.subheading}
                    onChange={(e) => {
                      const next = [...data.customSections];
                      const entries = [...sec.entries];
                      entries[eIdx] = { ...entry, subheading: e.target.value };
                      next[sIdx] = { ...sec, entries };
                      onDataChange({ ...data, customSections: next });
                    }}
                    placeholder="Subtitle / Venue"
                    className={inputCls}
                  />
                  <input
                    value={entry.date}
                    onChange={(e) => {
                      const next = [...data.customSections];
                      const entries = [...sec.entries];
                      entries[eIdx] = { ...entry, date: e.target.value };
                      next[sIdx] = { ...sec, entries };
                      onDataChange({ ...data, customSections: next });
                    }}
                    placeholder="Year / Date"
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  value={entry.bullets.join('\n')}
                  onChange={(e) => {
                    const next = [...data.customSections];
                    const entries = [...sec.entries];
                    entries[eIdx] = {
                      ...entry,
                      bullets: e.target.value.split('\n'),
                    };
                    next[sIdx] = { ...sec, entries };
                    onDataChange({ ...data, customSections: next });
                  }}
                  placeholder="Details (one point per line)"
                  className={textareaCls}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export { cn };

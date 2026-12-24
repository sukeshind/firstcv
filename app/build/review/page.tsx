'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Lock, Pencil } from 'lucide-react';
import { buildFormattedResume } from '@/lib/ats/formatter';
import {
  ATS_ACCENTS,
  ATS_TEMPLATES,
  type AtsAccentId,
  type AtsTemplateId,
} from '@/lib/ats/templates';
import { useDraftResume } from '@/lib/builder/use-draft-resume';
import {
  cleanDegreePart,
  EXPERIENCE_LEVEL_OPTIONS,
  formatDegreeLine,
} from '@/lib/schemas/resume';
import { localResumes } from '@/lib/storage/local-resumes';
import { GlassButton } from '@/components/ui/glass-button';
import { cn } from '@/lib/utils';

function SectionSummaryCard({
  title,
  editHref,
  children,
}: {
  title: string;
  editHref: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-[var(--fg)]">{title}</h2>
        <Link
          href={editHref}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 text-xs font-semibold text-[var(--accent-text)] hover:border-[#FF6A1A]"
        >
          <Pencil className="h-3 w-3" aria-hidden="true" />
          Edit
        </Link>
      </div>
      <div className="text-xs leading-relaxed text-[var(--fg-muted)] sm:text-sm">{children}</div>
    </div>
  );
}

export default function ReviewPage() {
  const router = useRouter();
  const { draft, hydrated, updateDraft } = useDraftResume();
  const [selectedTemplate, setSelectedTemplate] = useState<AtsTemplateId>('corporate');
  const [selectedAccent, setSelectedAccent] = useState<AtsAccentId>('orange');

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-[var(--fg-muted)]">
        Loading review…
      </div>
    );
  }

  const d = draft.data;
  const skillCount = d.skills.reduce((acc, g) => acc + g.items.length, 0);
  const levelLabel =
    EXPERIENCE_LEVEL_OPTIONS.find((opt) => opt.value === (d.experienceLevel ?? 'student_fresher'))
      ?.label ?? 'Student / Fresher';

  const { report } = buildFormattedResume(d, draft.jobDescription);

  const handleBuildResume = () => {
    const { formatted } = buildFormattedResume(d, draft.jobDescription);
    const saved = localResumes.create({
      title: draft.title?.trim() || formatted.basics.fullName || 'My Resume',
      templateId: selectedTemplate,
      accent: selectedAccent,
      data: formatted,
      jobDescription: draft.jobDescription,
    });
    router.push(`/build/result/${saved.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Link
          href="/build"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)] hover:text-[var(--fg)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to builder
        </Link>
        <h1 className="text-section text-[var(--fg)]">Review &amp; pick your template</h1>
        <p className="text-sm text-[var(--fg-muted)]">
          Everything formats locally in your browser. Zero sign-in, zero API keys, and your data
          never leaves this device.
        </p>
      </div>

      {/* Live ATS Readiness preview bar */}
      <div className="glass-card rounded-2xl border-[#FF6A1A]/35 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-bold text-[var(--fg)]">ATS Formatting Readiness</span>
          <span className="text-lg font-extrabold tabular-nums text-[var(--accent-text)]">
            {report.score} / 100
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#FFA23D] transition-all duration-300"
            style={{ width: `${report.score}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[var(--fg-muted)]">
          Local best-practice checklist ({report.checks.filter((c) => c.passed).length} of{' '}
          {report.checks.length} passed). You can see full tips and edit anything on the next
          screen.
        </p>
      </div>

      <div className="space-y-3">
        <SectionSummaryCard title="Target Context" editHref="/build?step=target">
          <p>
            <strong className="text-[var(--fg)]">Target role:</strong>{' '}
            {d.targetRole?.trim() || 'Not specified yet (add one for 100/100 readiness)'}
          </p>
          <p>
            <strong className="text-[var(--fg)]">Experience level:</strong> {levelLabel}
          </p>
          <p>
            <strong className="text-[var(--fg)]">Job description:</strong>{' '}
            {draft.jobDescription.trim()
              ? `${draft.jobDescription.trim().length} characters provided for keyword matching.`
              : 'None provided.'}
          </p>
        </SectionSummaryCard>

        <SectionSummaryCard title="Header & Contact" editHref="/build?step=basics">
          <p className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#FF6A1A]/12 px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Stored locally in this browser only
          </p>
          <p className="font-semibold text-[var(--fg)]">{d.basics.fullName || 'Not added yet'}</p>
          <p>
            {[d.basics.email, d.basics.phone ? `${d.basics.countryCode} ${d.basics.phone}` : '', d.basics.city, d.basics.state]
              .filter(Boolean)
              .join(' · ') || 'No contact details added yet.'}
          </p>
        </SectionSummaryCard>

        {d.summary.trim() ? (
          <SectionSummaryCard title="Custom Summary" editHref="/build?step=target">
            <p>{d.summary}</p>
            <button
              type="button"
              onClick={() => updateDraft((prev) => ({ ...prev, data: { ...prev.data, summary: '' } }))}
              className="mt-2 cursor-pointer text-xs font-semibold text-[var(--accent-text)] underline underline-offset-4"
            >
              Clear to auto-compose a clean summary from your target role &amp; facts
            </button>
          </SectionSummaryCard>
        ) : null}

        <SectionSummaryCard title={`Education (${d.education.length})`} editHref="/build?step=education">
          {d.education.length === 0 ? (
            <p>No education entries added yet.</p>
          ) : (
            <ul className="space-y-1">
              {d.education.map((edu) => {
                const deg = formatDegreeLine(edu.degree, edu.field);
                return (
                  <li key={edu.id}>
                    <strong className="text-[var(--fg)]">{cleanDegreePart(edu.institution) || 'Untitled'}</strong>
                    {deg ? ` — ${deg}` : ''}
                    {edu.grade ? ` (${edu.grade})` : ''}
                  </li>
                );
              })}
            </ul>
          )}
        </SectionSummaryCard>

        <SectionSummaryCard title={`Projects (${d.projects.length})`} editHref="/build?step=projects">
          {d.projects.length === 0 ? (
            <p>No projects added yet.</p>
          ) : (
            <ul className="space-y-1">
              {d.projects.map((p) => (
                <li key={p.id}>
                  <strong className="text-[var(--fg)]">{p.title || 'Untitled'}</strong>
                  {p.techStack ? ` · ${p.techStack}` : ''}
                </li>
              ))}
            </ul>
          )}
        </SectionSummaryCard>

        <SectionSummaryCard title={`Experience (${d.experience.length})`} editHref="/build?step=experience">
          {d.experience.length === 0 ? (
            <p>
              {d.experienceLevel === 'school_student'
                ? 'School student mode — Education, Projects, Skills & Activities lead.'
                : d.noExperienceYet
                  ? 'Fresher mode — Education & Projects lead.'
                  : 'No roles added yet.'}
            </p>
          ) : (
            <ul className="space-y-1">
              {d.experience.map((exp) => (
                <li key={exp.id}>
                  <strong className="text-[var(--fg)]">{exp.role || 'Role'}</strong> at{' '}
                  {exp.company || 'Company'}
                </li>
              ))}
            </ul>
          )}
        </SectionSummaryCard>

        <SectionSummaryCard title={`Skills & Languages (${skillCount} skills)`} editHref="/build?step=skills">
          <p>
            {skillCount === 0
              ? 'No skills added yet.'
              : d.skills
                  .filter((g) => g.items.length > 0)
                  .map((g) => `${g.name}: ${g.items.join(', ')}`)
                  .join(' | ')}
          </p>
        </SectionSummaryCard>
      </div>

      {/* Template & accent chooser */}
      <section className="glass-card space-y-5 rounded-3xl p-5 sm:p-6">
        <div>
          <h2 className="text-base font-bold text-[var(--fg)]">Choose an ATS-safe template</h2>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
            Every template is single-column, selectable text, zero tables. Switch anytime on the
            result screen.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {ATS_TEMPLATES.map((tpl) => {
            const active = selectedTemplate === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplate(tpl.id)}
                className={cn(
                  'flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 text-left transition-colors',
                  active
                    ? 'border-[#FF6A1A] bg-[#FF6A1A]/12'
                    : 'border-[var(--border)] bg-black/5 hover:border-[var(--border-strong)]',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--fg)]">{tpl.name}</span>
                  {active ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FF6A1A] text-[#0B0B0F]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
                <p className="text-xs leading-relaxed text-[var(--fg-muted)]">{tpl.description}</p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-[var(--fg)]">Accent color:</span>
          {ATS_ACCENTS.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => setSelectedAccent(acc.id)}
              aria-label={`${acc.label} accent`}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold',
                selectedAccent === acc.id
                  ? 'border-[#FF6A1A] bg-[#FF6A1A]/15 text-[var(--fg)]'
                  : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]',
              )}
            >
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: acc.swatch }} />
              {acc.label}
            </button>
          ))}
        </div>

        <GlassButton
          variant="primary"
          size="lg"
          onClick={handleBuildResume}
          className="w-full"
        >
          Build My ATS Resume
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </GlassButton>
      </section>
    </div>
  );
}

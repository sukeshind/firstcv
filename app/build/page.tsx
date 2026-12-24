'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  RotateCcw,
  Sparkles,
  Undo2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  BUILDER_STEPS,
  BuilderStepEditor,
  type BuilderStepId,
} from '@/components/builder/section-editors';
import { GlassButton } from '@/components/ui/glass-button';
import { saveDraftToStorage, useDraftResume } from '@/lib/builder/use-draft-resume';
import { createEmptyResumeData } from '@/lib/schemas/resume';
import { cn } from '@/lib/utils';

function BuilderInner() {
  const router = useRouter();
  const params = useSearchParams();
  const stepParam = params.get('step') as BuilderStepId | null;

  const { draft, hydrated, lastSavedAt, canUndo, updateDraft, undo } = useDraftResume();

  const [stepIndex, setStepIndex] = useState(() => {
    if (!stepParam) return 0;
    const found = BUILDER_STEPS.findIndex((s) => s.id === stepParam);
    return found >= 0 ? found : 0;
  });

  const currentStep = BUILDER_STEPS[stepIndex]!;
  const progressPct = Math.round(((stepIndex + 1) / BUILDER_STEPS.length) * 100);

  const handleResetSection = () => {
    const empty = createEmptyResumeData();
    updateDraft((prev) => {
      switch (currentStep.id) {
        case 'target':
          return {
            ...prev,
            jobDescription: '',
            data: { ...prev.data, targetRole: '', experienceLevel: 'student_fresher', summary: '' },
          };
        case 'basics':
          return { ...prev, data: { ...prev.data, basics: empty.basics } };
        case 'education':
          return { ...prev, data: { ...prev.data, education: [] } };
        case 'projects':
          return { ...prev, data: { ...prev.data, projects: [] } };
        case 'experience':
          return { ...prev, data: { ...prev.data, experience: [], noExperienceYet: true } };
        case 'skills':
          return { ...prev, data: { ...prev.data, skills: empty.skills, languages: [] } };
        case 'extras':
          return {
            ...prev,
            data: {
              ...prev.data,
              certifications: [],
              awards: [],
              activities: [],
              customSections: [],
            },
          };
      }
    });
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-[var(--fg-muted)]">
        Loading your resume draft…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-3 pb-28 pt-5 sm:px-6 lg:pb-14">
      {/* Top toolbar */}
      <div className="glass-card mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-base font-bold text-[var(--fg)] sm:text-lg">
            Resume Builder
          </h1>
          <input
            aria-label="Resume title"
            value={draft.title}
            onChange={(e) => updateDraft((prev) => ({ ...prev, title: e.target.value }))}
            className="hidden max-w-[180px] rounded-lg border border-[var(--border)] bg-transparent px-2.5 py-1 text-xs font-medium text-[var(--fg)] focus:border-[#FF6A1A] focus:outline-none sm:block"
          />
          <span className="hidden text-[11px] text-[var(--fg-muted)] md:inline">
            {lastSavedAt ? 'Autosaved on device' : 'Ready'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canUndo}
            onClick={undo}
            title="Undo"
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-[var(--border)] px-2.5 text-xs font-semibold text-[var(--fg-muted)] hover:text-[var(--fg)] disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          <Link href="/build/review" onClick={() => saveDraftToStorage(draft)}>
            <GlassButton variant="primary" size="sm">
              Review &amp; Generate
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </GlassButton>
          </Link>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-5 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
          <span>
            Step {stepIndex + 1} of {BUILDER_STEPS.length} ·{' '}
            <strong className="text-[var(--fg)]">{currentStep.label}</strong>
          </span>
          <span className="tabular-nums">{progressPct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#FFA23D] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Focused 2-column desktop layout (no A4 preview until AI generates your resume) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="hidden space-y-4 lg:col-span-3 lg:block">
          <nav aria-label="Builder steps" className="glass-card space-y-1 rounded-2xl p-2.5">
            {BUILDER_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={cn(
                  'flex min-h-[42px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-xs font-semibold transition-colors',
                  idx === stepIndex
                    ? 'bg-[#FF6A1A] text-[#0B0B0F]'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--fg)]',
                )}
              >
                <span className="w-4 shrink-0 text-[11px] opacity-75">{idx + 1}.</span>
                <span className="truncate">{s.shortLabel}</span>
              </button>
            ))}
          </nav>

          <div className="glass-card space-y-2.5 rounded-2xl p-4 text-xs leading-relaxed text-[var(--fg-muted)]">
            <p className="flex items-center gap-1.5 font-bold text-[var(--fg)]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6A1A]" aria-hidden="true" />
              What happens next
            </p>
            <p>
              After these 7 steps, FirstCV formats your answers into clean, single-column ATS-safe
              templates, scores formatting readiness up to 100/100, and lets you download PDF,
              DOCX, and HTML instantly.
            </p>
            <p className="flex items-center gap-1.5 pt-1 text-[11px] text-[var(--accent-text)]">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              100% browser-local. Zero login, zero API keys.
            </p>
          </div>
        </aside>

        <section className="glass-card rounded-3xl p-5 sm:p-7 lg:col-span-9">
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[var(--fg)]">{currentStep.label}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)] sm:text-sm">
                {currentStep.hint}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetSection}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>

          <BuilderStepEditor
            stepId={currentStep.id}
            data={draft.data}
            jobDescription={draft.jobDescription}
            onDataChange={(data) => updateDraft((prev) => ({ ...prev, data }))}
            onJobDescriptionChange={(jobDescription) =>
              updateDraft((prev) => ({ ...prev, jobDescription }))
            }
          />

          {/* Desktop prev/next controls */}
          <div className="mt-7 hidden items-center justify-between gap-3 border-t border-[var(--border)] pt-5 lg:flex">
            <GlassButton
              variant="secondary"
              size="sm"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </GlassButton>
            {stepIndex < BUILDER_STEPS.length - 1 ? (
              <GlassButton
                variant="primary"
                size="sm"
                onClick={() => setStepIndex((i) => Math.min(BUILDER_STEPS.length - 1, i + 1))}
              >
                Next: {BUILDER_STEPS[stepIndex + 1]?.shortLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </GlassButton>
            ) : (
              <GlassButton
                variant="primary"
                size="sm"
                onClick={() => {
                  saveDraftToStorage(draft);
                  router.push('/build/review');
                }}
              >
                Review &amp; Generate
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </GlassButton>
            )}
          </div>
        </section>
      </div>

      {/* Mobile sticky bottom navigation bar */}
      <div className="glass-header fixed inset-x-0 bottom-0 z-30 border-b-0 border-t border-[var(--border)] px-4 pb-safe pt-2.5 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <GlassButton
            variant="secondary"
            size="md"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="flex-1"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </GlassButton>
          {stepIndex < BUILDER_STEPS.length - 1 ? (
            <GlassButton
              variant="primary"
              size="md"
              onClick={() => setStepIndex((i) => Math.min(BUILDER_STEPS.length - 1, i + 1))}
              className="flex-[1.5]"
            >
              Next: {BUILDER_STEPS[stepIndex + 1]?.shortLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </GlassButton>
          ) : (
            <GlassButton
              variant="primary"
              size="md"
              onClick={() => {
                saveDraftToStorage(draft);
                router.push('/build/review');
              }}
              className="flex-[1.5]"
            >
              Review
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </GlassButton>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BuildPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-[var(--fg-muted)]">
          Loading builder…
        </div>
      }
    >
      <BuilderInner />
    </Suspense>
  );
}

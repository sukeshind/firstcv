'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Check,
  Circle,
  Code2,
  Download,
  Eye,
  FileText,
  Lightbulb,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { buildFormattedResume } from '@/lib/ats/formatter';
import {
  ATS_ACCENTS,
  ATS_TEMPLATES,
  renderResumeTemplateHtml,
  type AtsAccentId,
  type AtsTemplateId,
} from '@/lib/ats/templates';
import { printResumeHtml, ResumeHtmlViewer } from '@/components/preview/resume-html-viewer';
import { GlassButton, type MorphState } from '@/components/ui/glass-button';
import { formatFileSlug, type ResumeData } from '@/lib/schemas/resume';
import { localResumes, type SavedLocalResume } from '@/lib/storage/local-resumes';
import { cn } from '@/lib/utils';

export default function ResultPage() {
  const params = useParams<{ id: string }>();
  const resumeId = params?.id ?? '';

  const [record, setRecord] = useState<SavedLocalResume | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'edit'>('preview');
  const [pdfMorph, setPdfMorph] = useState<MorphState>('idle');
  const [htmlMorph, setHtmlMorph] = useState<MorphState>('idle');
  const [docxMorph, setDocxMorph] = useState<MorphState>('idle');

  useEffect(() => {
    queueMicrotask(() => {
      if (resumeId) {
        setRecord(localResumes.get(resumeId));
      }
      setLoaded(true);
    });
  }, [resumeId]);

  const persist = (patch: Partial<Pick<SavedLocalResume, 'title' | 'templateId' | 'accent' | 'data' | 'jobDescription'>>) => {
    if (!record) return;
    const updated = localResumes.update(record.id, patch);
    if (updated) {
      setRecord(updated);
    }
  };

  const atsAnalysis = useMemo(() => {
    if (!record) return null;
    return buildFormattedResume(record.data, record.jobDescription);
  }, [record]);

  const html = useMemo(() => {
    if (!record || !atsAnalysis) return '';
    return renderResumeTemplateHtml(
      record.data,
      record.templateId,
      record.accent,
    );
  }, [atsAnalysis, record]);

  const handleSavePdf = () => {
    if (!html) return;
    setPdfMorph('loading');
    try {
      printResumeHtml(html);
      setPdfMorph('success');
      setTimeout(() => setPdfMorph('idle'), 2000);
    } catch {
      setPdfMorph('idle');
    }
  };

  const handleDownloadHtml = () => {
    if (!record || !html) return;
    setHtmlMorph('loading');
    try {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${formatFileSlug(record.data.basics.fullName)}.html`;
      a.click();
      URL.revokeObjectURL(url);
      setHtmlMorph('success');
      setTimeout(() => setHtmlMorph('idle'), 2000);
    } catch {
      setHtmlMorph('idle');
    }
  };

  const handleDownloadDocx = async () => {
    if (!record) return;
    setDocxMorph('loading');
    try {
      const { renderResumeDocxBlob } = await import('@/lib/docx/render-resume-docx');
      const blob = await renderResumeDocxBlob(record.data);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${formatFileSlug(record.data.basics.fullName)}.docx`;
      a.click();
      URL.revokeObjectURL(url);
      setDocxMorph('success');
      setTimeout(() => setDocxMorph('idle'), 2000);
    } catch {
      setDocxMorph('idle');
    }
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 text-center text-sm text-[var(--fg-muted)]">
        Loading your resume…
      </div>
    );
  }

  if (!record || !atsAnalysis) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[var(--fg)]">Resume not found in this browser</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Resumes are stored locally in your browser. Open the builder to create a new one.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/build">
            <GlassButton variant="primary">Open Builder</GlassButton>
          </Link>
          <Link href="/dashboard">
            <GlassButton variant="secondary">My Resumes</GlassButton>
          </Link>
        </div>
      </div>
    );
  }

  const updateData = (next: ResumeData) => persist({ data: next });
  const { report } = atsAnalysis;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header bar */}
      <div className="glass-card flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-xl font-extrabold text-[var(--fg)]">{record.title}</h1>
          <p className="flex items-center gap-1.5 text-xs text-[var(--fg-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            100% free &amp; browser-local · No sign-in required to download.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GlassButton
            variant={activeTab === 'preview' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('preview')}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview
          </GlassButton>
          <GlassButton
            variant={activeTab === 'edit' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('edit')}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </GlassButton>
          <GlassButton
            variant="primary"
            size="sm"
            morphState={pdfMorph}
            successLabel="Print opened"
            onClick={handleSavePdf}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Save PDF
          </GlassButton>
        </div>
      </div>

      {/* Template & accent switcher */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {ATS_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => persist({ templateId: tpl.id as AtsTemplateId })}
              className={cn(
                'min-h-[36px] cursor-pointer rounded-full border px-3 text-xs font-semibold transition-colors',
                record.templateId === tpl.id
                  ? 'border-[#FF6A1A] bg-[#FF6A1A] text-[#0B0B0F]'
                  : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]',
              )}
            >
              {tpl.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {ATS_ACCENTS.map((acc) => (
            <button
              key={acc.id}
              type="button"
              aria-label={`${acc.label} accent`}
              onClick={() => persist({ accent: acc.id as AtsAccentId })}
              className={cn(
                'flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2',
                record.accent === acc.id ? 'border-[#FF6A1A]' : 'border-transparent',
              )}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full ring-1 ring-[var(--border-strong)]"
                style={{ backgroundColor: acc.swatch }}
              >
                {record.accent === acc.id ? <Check className="h-3 w-3 text-white" /> : null}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main sandboxed A4 preview or inline editor */}
        <div className="lg:col-span-8">
          {activeTab === 'preview' ? (
            <ResumeHtmlViewer
              html={html}
              title={`${record.title} — ATS A4 Preview`}
              className="min-h-[72svh]"
            />
          ) : (
            <div className="glass-card space-y-5 rounded-3xl p-5 sm:p-6">
              <div>
                <h2 className="text-base font-bold text-[var(--fg)]">Quick inline edits</h2>
                <p className="text-xs text-[var(--fg-muted)]">
                  Changes save automatically in your browser and update the preview &amp; score
                  immediately.
                </p>
              </div>

              <div>
                <label htmlFor="res-edit-name" className="mb-1 block text-xs font-semibold text-[var(--fg)]">
                  Full name
                </label>
                <input
                  id="res-edit-name"
                  value={record.data.basics.fullName}
                  onChange={(e) =>
                    updateData({
                      ...record.data,
                      basics: { ...record.data.basics, fullName: e.target.value },
                    })
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-black/5 px-3.5 text-sm text-[var(--fg)]"
                />
              </div>

              <div>
                <label htmlFor="res-edit-role" className="mb-1 block text-xs font-semibold text-[var(--fg)]">
                  Target job title
                </label>
                <input
                  id="res-edit-role"
                  value={record.data.targetRole ?? ''}
                  onChange={(e) => updateData({ ...record.data, targetRole: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-black/5 px-3.5 text-sm text-[var(--fg)]"
                />
              </div>

              <div>
                <label htmlFor="res-edit-summary" className="mb-1 block text-xs font-semibold text-[var(--fg)]">
                  Summary
                </label>
                <textarea
                  id="res-edit-summary"
                  rows={4}
                  value={record.data.summary}
                  onChange={(e) => updateData({ ...record.data, summary: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-black/5 px-3.5 py-2.5 text-sm text-[var(--fg)]"
                />
              </div>

              {record.data.projects.map((proj, pIdx) => (
                <div key={proj.id} className="space-y-2 rounded-2xl border border-[var(--border)] p-4">
                  <p className="text-xs font-bold text-[var(--fg)]">Project: {proj.title}</p>
                  {proj.bullets.map((b, bIdx) => (
                    <textarea
                      key={bIdx}
                      rows={2}
                      value={b}
                      onChange={(e) => {
                        const nextProjects = [...record.data.projects];
                        const nextBullets = [...proj.bullets];
                        nextBullets[bIdx] = e.target.value;
                        nextProjects[pIdx] = { ...proj, bullets: nextBullets };
                        updateData({ ...record.data, projects: nextProjects });
                      }}
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-black/5 px-3 py-2 text-xs text-[var(--fg)]"
                    />
                  ))}
                </div>
              ))}

              {record.data.experience.map((exp, eIdx) => (
                <div key={exp.id} className="space-y-2 rounded-2xl border border-[var(--border)] p-4">
                  <p className="text-xs font-bold text-[var(--fg)]">
                    {exp.role} at {exp.company}
                  </p>
                  {exp.bullets.map((b, bIdx) => (
                    <textarea
                      key={bIdx}
                      rows={2}
                      value={b}
                      onChange={(e) => {
                        const nextExp = [...record.data.experience];
                        const nextBullets = [...exp.bullets];
                        nextBullets[bIdx] = e.target.value;
                        nextExp[eIdx] = { ...exp, bullets: nextBullets };
                        updateData({ ...record.data, experience: nextExp });
                      }}
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-black/5 px-3 py-2 text-xs text-[var(--fg)]"
                    />
                  ))}
                </div>
              ))}

              <div className="flex flex-wrap gap-2">
                <GlassButton variant="primary" size="sm" onClick={() => setActiveTab('preview')}>
                  View updated A4 preview
                </GlassButton>
                <Link href="/build">
                  <GlassButton variant="secondary" size="sm">
                    Open builder
                  </GlassButton>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ATS Readiness Scorecard & Downloads */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="glass-card space-y-4 rounded-3xl p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--fg)]">ATS Readiness Score</h2>
              <span className="text-2xl font-extrabold tabular-nums text-[var(--accent-text)]">
                {report.score}
                <span className="text-xs font-semibold text-[var(--fg-muted)]"> / 100</span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#FFA23D] transition-all duration-300"
                style={{ width: `${report.score}%` }}
              />
            </div>

            <ul className="space-y-2 text-xs">
              {report.checks.map((item) => (
                <li key={item.id} className="flex items-start gap-2">
                  {item.passed ? (
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className={item.passed ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'}>
                      {item.label}
                    </span>
                    <span className="ml-1.5 tabular-nums text-[10px] text-[var(--fg-muted)]">
                      ({item.points}/{item.maxPoints})
                    </span>
                    {item.tip ? (
                      <p className="mt-0.5 text-[11px] text-[var(--accent-text)]">{item.tip}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            <p className="border-t border-[var(--border)] pt-2.5 text-[11px] leading-relaxed text-[var(--fg-muted)]">
              Transparent local formatting check. No tool can guarantee third-party ATS rankings,
              interviews, or jobs.
            </p>
          </div>

          <div className="glass-card space-y-3 rounded-3xl p-5">
            <h2 className="text-sm font-bold text-[var(--fg)]">Download (Free)</h2>
            <div className="flex flex-col gap-2">
              <GlassButton
                variant="primary"
                size="sm"
                morphState={pdfMorph}
                successLabel="Print opened"
                className="w-full"
                onClick={handleSavePdf}
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Save as PDF (A4)
              </GlassButton>
              <GlassButton
                variant="secondary"
                size="sm"
                morphState={docxMorph}
                successLabel="DOCX saved"
                className="w-full"
                onClick={() => void handleDownloadDocx()}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download DOCX
              </GlassButton>
              <GlassButton
                variant="secondary"
                size="sm"
                morphState={htmlMorph}
                successLabel="HTML saved"
                className="w-full"
                onClick={handleDownloadHtml}
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                Download HTML
              </GlassButton>
            </div>
          </div>

          {report.tips.length > 0 ? (
            <div className="glass-card space-y-2 rounded-3xl p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--fg)]">
                <Lightbulb className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                Suggestions
              </h2>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                {report.tips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {report.matchedKeywords.length > 0 || report.missingKeywords.length > 0 ? (
            <div className="glass-card space-y-2.5 rounded-3xl p-5 text-xs">
              <h2 className="text-sm font-bold text-[var(--fg)]">Job keyword check</h2>
              {report.matchedKeywords.length > 0 ? (
                <p className="text-[var(--fg)]">
                  <strong>Matched:</strong> {report.matchedKeywords.join(', ')}
                </p>
              ) : null}
              {report.missingKeywords.length > 0 ? (
                <p className="text-[var(--fg-muted)]">
                  <strong>Not listed yet:</strong> {report.missingKeywords.join(', ')}
                </p>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Copy, Download, FilePlus2, FileText, Pencil, Trash2 } from 'lucide-react';
import { GlassButton } from '@/components/ui/glass-button';
import { localResumes, type SavedLocalResume } from '@/lib/storage/local-resumes';

export default function DashboardPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<SavedLocalResume[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const reload = () => setResumes(localResumes.list());

  useEffect(() => {
    queueMicrotask(() => {
      setResumes(localResumes.list());
      setLoaded(true);
    });
  }, []);

  const handleExportBackup = () => {
    const blob = new Blob([localResumes.exportAllJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'firstcv-resumes-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAll = () => {
    if (window.confirm('Delete all resumes and drafts saved in this browser?')) {
      localResumes.clearAll();
      reload();
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
            Saved in this browser
          </p>
          <h1 className="text-section mt-1 text-[var(--fg)]">My resumes</h1>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            No account needed — all resumes stay inside your browser&apos;s local storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {resumes.length > 0 ? (
            <>
              <GlassButton variant="secondary" size="sm" onClick={handleExportBackup}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Backup JSON
              </GlassButton>
              <button
                type="button"
                onClick={handleClearAll}
                className="min-h-[38px] cursor-pointer rounded-xl border border-[var(--border)] px-3 text-xs font-semibold text-[var(--fg-muted)] hover:border-red-500/40 hover:text-red-400"
              >
                Clear all
              </button>
            </>
          ) : null}
          <Link href="/build">
            <GlassButton variant="primary" size="sm">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Create new
            </GlassButton>
          </Link>
        </div>
      </div>

      {!loaded ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card h-56 rounded-3xl p-4">
              <div className="shimmer-bar h-full w-full rounded-2xl" />
            </div>
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <div className="glass-card mt-10 rounded-3xl p-10 text-center">
          <h2 className="text-lg font-bold text-[var(--fg)]">No saved resumes yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--fg-muted)]">
            Answer 7 simple steps in the builder and save clean, single-column ATS resumes right in
            your browser.
          </p>
          <div className="mt-5">
            <GlassButton variant="primary" onClick={() => router.push('/build')}>
              Create Resume
            </GlassButton>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {resumes.map((rec) => (
            <article key={rec.id} className="glass-card flex flex-col gap-3 rounded-3xl p-3.5">
              <Link
                href={`/build/result/${rec.id}`}
                className="flex h-36 flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-black/10 p-4 text-center transition-colors hover:border-[#FF6A1A]/50"
              >
                <FileText className="h-8 w-8 text-[var(--accent-text)]" aria-hidden="true" />
                <span className="line-clamp-2 text-xs font-semibold text-[var(--fg)]">
                  {rec.data.targetRole?.trim() || 'ATS Resume'}
                </span>
              </Link>
              <div className="flex flex-1 flex-col gap-2 px-1">
                {editingId === rec.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!editingTitle.trim()) return;
                      localResumes.update(rec.id, { title: editingTitle.trim() });
                      setEditingId(null);
                      reload();
                    }}
                    className="flex gap-1.5"
                  >
                    <input
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      autoFocus
                      className="min-h-[34px] flex-1 rounded-lg border border-[#FF6A1A] bg-transparent px-2 text-xs text-[var(--fg)]"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg bg-[#FF6A1A] px-2.5 text-xs font-bold text-[#0B0B0F]"
                    >
                      Save
                    </button>
                  </form>
                ) : (
                  <Link
                    href={`/build/result/${rec.id}`}
                    className="truncate text-sm font-bold text-[var(--fg)] hover:text-[var(--accent-text)]"
                  >
                    {rec.title}
                  </Link>
                )}
                <p className="text-[11px] text-[var(--fg-muted)]">
                  {rec.templateId} · Updated {new Date(rec.updatedAt).toLocaleDateString('en-IN')}
                </p>
                <div className="mt-auto flex items-center gap-1.5 pt-2">
                  <button
                    type="button"
                    aria-label={`Rename ${rec.title}`}
                    onClick={() => {
                      setEditingId(rec.id);
                      setEditingTitle(rec.title);
                    }}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Duplicate ${rec.title}`}
                    onClick={() => {
                      localResumes.duplicate(rec.id);
                      reload();
                    }}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${rec.title}`}
                    onClick={() => {
                      localResumes.remove(rec.id);
                      reload();
                    }}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--fg-muted)] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

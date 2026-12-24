'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createEmptyResumeData,
  type AccentId,
  type ResumeData,
  type TemplateId,
} from '@/lib/schemas/resume';

export interface LocalDraftPayload {
  resumeId?: string;
  title: string;
  templateId: TemplateId;
  accent: AccentId;
  data: ResumeData;
  jobDescription: string;
  updatedAt: string;
}

const DRAFT_STORAGE_KEY = 'firstcv_draft_resume';

function createDefaultDraft(templateId?: TemplateId, accent?: AccentId): LocalDraftPayload {
  return {
    title: 'My Resume',
    templateId: templateId ?? 'corporate',
    accent: accent ?? 'orange',
    data: createEmptyResumeData(),
    jobDescription: '',
    updatedAt: new Date().toISOString(),
  };
}

function normalizeDraftData(raw: ResumeData): ResumeData {
  const empty = createEmptyResumeData();
  return {
    ...empty,
    ...raw,
    targetRole: raw.targetRole ?? '',
    experienceLevel: raw.experienceLevel ?? 'student_fresher',
    basics: { ...empty.basics, ...(raw.basics ?? {}) },
    education: (raw.education ?? []).map((e) => ({
      ...e,
      coursework: e.coursework ?? '',
      highlights: e.highlights ?? [],
    })),
    projects: (raw.projects ?? []).map((p) => ({
      ...p,
      description: p.description ?? '',
      impact: p.impact ?? '',
      bullets: p.bullets ?? [],
    })),
    experience: (raw.experience ?? []).map((exp) => ({
      ...exp,
      notes: exp.notes ?? '',
      achievements: exp.achievements ?? '',
      bullets: exp.bullets ?? [],
    })),
    skills:
      raw.skills && raw.skills.length > 0 ? raw.skills : empty.skills,
    certifications: raw.certifications ?? [],
    languages: raw.languages ?? [],
    awards: raw.awards ?? [],
    activities: raw.activities ?? [],
    customSections: raw.customSections ?? [],
    sectionOrder: raw.sectionOrder && raw.sectionOrder.length > 0 ? raw.sectionOrder : empty.sectionOrder,
    hiddenSections: { ...empty.hiddenSections, ...(raw.hiddenSections ?? {}) },
  };
}

export function loadDraftFromStorage(): LocalDraftPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalDraftPayload>;
    if (!parsed.data) return null;
    return {
      resumeId: parsed.resumeId,
      title: parsed.title ?? 'My Resume',
      templateId: parsed.templateId ?? 'corporate',
      accent: parsed.accent ?? 'orange',
      data: normalizeDraftData(parsed.data),
      jobDescription: parsed.jobDescription ?? '',
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveDraftToStorage(draft: LocalDraftPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}

export function useDraftResume(initialTemplate?: TemplateId, initialAccent?: AccentId) {
  const [draft, setDraft] = useState<LocalDraftPayload>(() =>
    createDefaultDraft(initialTemplate, initialAccent),
  );
  const [hydrated, setHydrated] = useState(false);
  const [undoStack, setUndoStack] = useState<LocalDraftPayload[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const saved = loadDraftFromStorage();
      if (saved) {
        setDraft({
          ...saved,
          templateId: initialTemplate ?? saved.templateId,
          accent: initialAccent ?? saved.accent,
        });
      } else {
        setDraft(createDefaultDraft(initialTemplate, initialAccent));
      }
      setHydrated(true);
    });
  }, [initialAccent, initialTemplate]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      const stamp = new Date().toISOString();
      const updated = { ...draft, updatedAt: stamp };
      saveDraftToStorage(updated);
      setLastSavedAt(stamp);
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, hydrated]);

  const updateDraft = useCallback(
    (updater: (prev: LocalDraftPayload) => LocalDraftPayload) => {
      setDraft((prev) => {
        const next = updater(prev);
        setUndoStack((stack) => [...stack.slice(-14), prev]);
        return next;
      });
    },
    [],
  );

  const undo = useCallback(() => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1]!;
      setDraft(previous);
      return stack.slice(0, -1);
    });
  }, []);

  return {
    draft,
    hydrated,
    lastSavedAt,
    canUndo: undoStack.length > 0,
    setDraft,
    updateDraft,
    undo,
  };
}

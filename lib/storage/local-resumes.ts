'use client';

import type { ResumeData } from '@/lib/schemas/resume';
import type { AtsAccentId, AtsTemplateId } from '@/lib/ats/templates';

export interface SavedLocalResume {
  id: string;
  title: string;
  templateId: AtsTemplateId;
  accent: AtsAccentId;
  data: ResumeData;
  jobDescription: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'firstcv_saved_resumes_v1';

function readAll(): SavedLocalResume[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as SavedLocalResume[]) : [];
  } catch {
    return [];
  }
}

function writeAll(items: SavedLocalResume[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const localResumes = {
  list(): SavedLocalResume[] {
    return readAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  get(id: string): SavedLocalResume | null {
    return readAll().find((item) => item.id === id) ?? null;
  },

  create(input: {
    title?: string;
    templateId?: AtsTemplateId;
    accent?: AtsAccentId;
    data: ResumeData;
    jobDescription?: string;
  }): SavedLocalResume {
    const now = new Date().toISOString();
    const record: SavedLocalResume = {
      id: generateId(),
      title: input.title?.trim() || input.data.basics.fullName.trim() || 'My Resume',
      templateId: input.templateId ?? 'corporate',
      accent: input.accent ?? 'orange',
      data: input.data,
      jobDescription: input.jobDescription ?? '',
      createdAt: now,
      updatedAt: now,
    };
    const all = readAll();
    writeAll([record, ...all]);
    return record;
  },

  update(
    id: string,
    patch: Partial<Pick<SavedLocalResume, 'title' | 'templateId' | 'accent' | 'data' | 'jobDescription'>>,
  ): SavedLocalResume | null {
    const all = readAll();
    const idx = all.findIndex((item) => item.id === id);
    if (idx < 0) return null;
    const updated: SavedLocalResume = {
      ...all[idx]!,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    all[idx] = updated;
    writeAll(all);
    return updated;
  },

  duplicate(id: string): SavedLocalResume | null {
    const source = localResumes.get(id);
    if (!source) return null;
    return localResumes.create({
      title: `${source.title} (Copy)`,
      templateId: source.templateId,
      accent: source.accent,
      data: structuredClone(source.data),
      jobDescription: source.jobDescription,
    });
  },

  remove(id: string): void {
    writeAll(readAll().filter((item) => item.id !== id));
  },

  exportAllJson(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'FirstCV (Open Source)',
        resumes: readAll(),
      },
      null,
      2,
    );
  },

  clearAll(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('firstcv_draft_resume');
    } catch {
      // ignore
    }
  },
};

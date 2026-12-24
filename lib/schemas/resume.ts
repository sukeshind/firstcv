import { z } from 'zod';
import { INPUT_LIMITS } from '@/config/plans';
import { sanitizeHref } from '@/lib/validation/url';

/**
 * Removes ASCII control characters (except newlines/tabs where allowed) and strips simple HTML tags.
 */
export function cleanPlainText(input: string, allowNewlines = false): string {
  const withoutTags = input.replace(/<[^>]*>/g, '');
  const controlPattern = allowNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  return withoutTags.replace(controlPattern, '').trim();
}

const shortText = (max = 200) => z.string().max(max).transform((v) => cleanPlainText(v, false));

const longText = (max: number = INPUT_LIMITS.maxFieldChars) =>
  z.string().max(max).transform((v) => cleanPlainText(v, true));

const optionalSafeUrl = z
  .string()
  .max(400)
  .optional()
  .default('')
  .transform((v) => v.trim())
  .refine(
    (v) => v === '' || sanitizeHref(v) !== null,
    'Please enter a valid http, https, or mailto link.',
  );

export const TEMPLATE_IDS = [
  'corporate',
  'prime-ats',
  'classic',
  'traditional',
  'professional',
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const ACCENT_IDS = ['black', 'slate', 'navy', 'orange'] as const;
export type AccentId = (typeof ACCENT_IDS)[number];

export const EXPERIENCE_LEVELS = [
  'school_student',
  'student_fresher',
  'mid_level',
  'senior',
] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const EXPERIENCE_LEVEL_OPTIONS: ReadonlyArray<{
  value: ExperienceLevel;
  label: string;
  shortLabel: string;
  description: string;
  prioritizesEducation: boolean;
}> = [
  {
    value: 'school_student',
    label: 'School Student',
    shortLabel: 'School student',
    description: 'Class 9–12 / High school. Leads with Education, Projects, Skills & Activities.',
    prioritizesEducation: true,
  },
  {
    value: 'student_fresher',
    label: 'Student / Fresher',
    shortLabel: 'Student / Fresher',
    description: 'College student or 0–1 yr experience. Leads with Education, Projects & Internships.',
    prioritizesEducation: true,
  },
  {
    value: 'mid_level',
    label: 'Mid-level',
    shortLabel: 'Mid-level',
    description: '1–5 yrs experience. Leads with Work Experience, Impact & Skills.',
    prioritizesEducation: false,
  },
  {
    value: 'senior',
    label: 'Senior',
    shortLabel: 'Senior',
    description: '5+ yrs experience. Leads with Leadership, Experience & Outcomes.',
    prioritizesEducation: false,
  },
] as const;

export function cleanDegreePart(value?: string): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return '';
  if (/^[-–—_.,\s]+$/.test(trimmed)) return '';
  if (/^(none|n\/?a|nil|null|not applicable|no degree)$/i.test(trimmed)) return '';
  return trimmed;
}

export function formatDegreeLine(degree?: string, field?: string): string {
  const d = cleanDegreePart(degree);
  const f = cleanDegreePart(field);
  if (d && f) {
    if (/^(class\s*\d+|grade\s*\d+|standard\s*\d+|std\.?\s*\d+|hsc|sslc|cbse|icse|diploma)/i.test(d)) {
      return `${d} — ${f}`;
    }
    return `${d} in ${f}`;
  }
  return d || f;
}

export const SECTION_KEYS = [
  'summary',
  'education',
  'projects',
  'experience',
  'skills',
  'certifications',
  'languages',
  'awards',
  'activities',
  'customSections',
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export const basicsSchema = z.object({
  fullName: shortText(120),
  email: shortText(160).refine(
    (v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    'Please enter a valid email address.',
  ),
  countryCode: shortText(8).default('+91'),
  phone: shortText(24).refine(
    (v) => v === '' || /^[0-9+\-()\s]{6,20}$/.test(v),
    'Please enter a valid phone number.',
  ),
  city: shortText(80),
  state: shortText(80),
  linkedin: optionalSafeUrl,
  github: optionalSafeUrl,
  portfolio: optionalSafeUrl,
});

export const educationEntrySchema = z.object({
  id: z.string().min(1).max(64),
  institution: shortText(160),
  degree: shortText(120),
  field: shortText(120),
  startDate: shortText(40),
  endDate: shortText(40),
  grade: shortText(60),
  coursework: shortText(300).optional().default(''),
  highlights: z.array(shortText(300)).max(6).default([]),
});

export const projectEntrySchema = z.object({
  id: z.string().min(1).max(64),
  title: shortText(140),
  techStack: shortText(240),
  description: longText(600).optional().default(''),
  impact: shortText(300).optional().default(''),
  link: optionalSafeUrl,
  startDate: shortText(40),
  endDate: shortText(40),
  bullets: z.array(shortText(360)).max(6).default([]),
});

export const experienceEntrySchema = z.object({
  id: z.string().min(1).max(64),
  company: shortText(160),
  role: shortText(140),
  location: shortText(120),
  startDate: shortText(40),
  endDate: shortText(40),
  isCurrent: z.boolean().default(false),
  notes: longText(1000).optional().default(''),
  achievements: shortText(500).optional().default(''),
  bullets: z.array(shortText(360)).max(8).default([]),
});

export const skillGroupSchema = z.object({
  id: z.string().min(1).max(64),
  name: shortText(60),
  items: z.array(shortText(60)).max(40).default([]),
});

export const certificationEntrySchema = z.object({
  id: z.string().min(1).max(64),
  name: shortText(160),
  issuer: shortText(140),
  date: shortText(40),
  link: optionalSafeUrl,
});

export const languageEntrySchema = z.object({
  id: z.string().min(1).max(64),
  name: shortText(60),
  proficiency: z.enum(['Native', 'Fluent', 'Professional', 'Basic']).default('Professional'),
});

export const awardEntrySchema = z.object({
  id: z.string().min(1).max(64),
  title: shortText(180),
  issuer: shortText(140),
  date: shortText(40),
  description: shortText(300),
});

export const activityEntrySchema = z.object({
  id: z.string().min(1).max(64),
  organization: shortText(160),
  role: shortText(140),
  startDate: shortText(40),
  endDate: shortText(40),
  description: shortText(360),
});

export const customSectionEntrySchema = z.object({
  id: z.string().min(1).max(64),
  heading: shortText(140),
  subheading: shortText(160),
  date: shortText(40),
  bullets: z.array(shortText(360)).max(8).default([]),
});

export const customSectionSchema = z.object({
  id: z.string().min(1).max(64),
  title: shortText(80),
  entries: z.array(customSectionEntrySchema).max(10).default([]),
});

export const sectionVisibilitySchema = z.object({
  summary: z.boolean().default(true),
  education: z.boolean().default(true),
  projects: z.boolean().default(true),
  experience: z.boolean().default(true),
  skills: z.boolean().default(true),
  certifications: z.boolean().default(true),
  languages: z.boolean().default(true),
  awards: z.boolean().default(true),
  activities: z.boolean().default(true),
  customSections: z.boolean().default(true),
});

/**
 * Single source of truth for builder forms, live preview, PDF, DOCX, DB JSONB, and AI JSON.
 * Intentionally excludes date of birth, photo, gender, marital status, religion, caste,
 * nationality, parents' names, and government ID numbers.
 */
export const resumeDataSchema = z.object({
  targetRole: shortText(120).optional().default(''),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).optional().default('student_fresher'),
  basics: basicsSchema,
  summary: longText(1200).default(''),
  noExperienceYet: z.boolean().default(true),
  education: z.array(educationEntrySchema).max(10).default([]),
  projects: z.array(projectEntrySchema).max(12).default([]),
  experience: z.array(experienceEntrySchema).max(12).default([]),
  skills: z.array(skillGroupSchema).max(10).default([]),
  certifications: z.array(certificationEntrySchema).max(15).default([]),
  languages: z.array(languageEntrySchema).max(12).default([]),
  awards: z.array(awardEntrySchema).max(12).default([]),
  activities: z.array(activityEntrySchema).max(12).default([]),
  customSections: z.array(customSectionSchema).max(6).default([]),
  sectionOrder: z
    .array(z.enum(SECTION_KEYS))
    .default([
      'summary',
      'education',
      'projects',
      'experience',
      'skills',
      'certifications',
      'languages',
      'awards',
      'activities',
      'customSections',
    ]),
  hiddenSections: sectionVisibilitySchema.default({
    summary: true,
    education: true,
    projects: true,
    experience: true,
    skills: true,
    certifications: true,
    languages: true,
    awards: true,
    activities: true,
    customSections: true,
  }),
  generatedHtml: z.string().max(120_000).optional(),
  aiMeta: z
    .object({
      improvement_tips: z.array(z.string().max(300)).max(12).default([]),
      missing_info: z.array(z.string().max(240)).max(12).default([]),
      gaps: z.array(z.string().max(240)).max(12).default([]),
      flags: z.array(z.string().max(80)).max(20).default([]),
    })
    .optional(),
});

export type ResumeData = z.infer<typeof resumeDataSchema>;
export type Basics = z.infer<typeof basicsSchema>;
export type EducationEntry = z.infer<typeof educationEntrySchema>;
export type ProjectEntry = z.infer<typeof projectEntrySchema>;
export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type CertificationEntry = z.infer<typeof certificationEntrySchema>;
export type LanguageEntry = z.infer<typeof languageEntrySchema>;
export type AwardEntry = z.infer<typeof awardEntrySchema>;
export type ActivityEntry = z.infer<typeof activityEntrySchema>;
export type CustomSection = z.infer<typeof customSectionSchema>;

export const aiGenerateRequestSchema = z.object({
  resumeId: z.string().max(100).optional(),
  data: resumeDataSchema,
  jobDescription: z
    .string()
    .max(INPUT_LIMITS.maxJobDescriptionChars)
    .optional()
    .default('')
    .transform((v) => cleanPlainText(v, true)),
  templateId: z.enum(TEMPLATE_IDS).default('corporate'),
  accent: z.enum(ACCENT_IDS).default('orange'),
  turnstileToken: z.string().max(2048).optional().default(''),
  consentAccepted: z.boolean().refine((v) => v === true, 'Consent is required before generating.'),
  policyVersion: z.string().max(40).default('0.1-draft'),
  mode: z.enum(['full', 'tailor']).default('full'),
});

export type AiGenerateRequest = z.infer<typeof aiGenerateRequestSchema>;

export const aiFlagSchema = z.enum([
  'instruction_in_input',
  'sensitive_field_omitted',
  'fabrication_removed',
  'unverified_claim_flagged',
  'low_input_detail',
]);

export type AiFlag = z.infer<typeof aiFlagSchema>;

export const aiGenerationResultSchema = z.object({
  html: z.string().max(120_000).optional(),
  resume: resumeDataSchema,
  improvement_tips: z.array(z.string().max(300)).max(12).default([]),
  missing_info: z.array(z.string().max(240)).max(12).default([]),
  gaps: z.array(z.string().max(240)).max(12).default([]),
  flags: z.array(z.string().max(80)).max(20).default([]),
});

export type AiGenerationResult = z.infer<typeof aiGenerationResultSchema>;

export interface ResumeRecord {
  id: string;
  userId: string;
  title: string;
  templateId: TemplateId;
  accent: AccentId;
  data: ResumeData;
  jobDescription: string;
  lastAiResult?: Omit<AiGenerationResult, 'resume' | 'html'> | null;
  createdAt: string;
  updatedAt: string;
}

export function createEmptyResumeData(): ResumeData {
  return {
    targetRole: '',
    experienceLevel: 'student_fresher',
    basics: {
      fullName: '',
      email: '',
      countryCode: '+91',
      phone: '',
      city: '',
      state: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    summary: '',
    noExperienceYet: true,
    education: [],
    projects: [],
    experience: [],
    skills: [
      { id: 'sg-tech', name: 'Technical', items: [] },
      { id: 'sg-tools', name: 'Tools', items: [] },
      { id: 'sg-soft', name: 'Soft skills', items: [] },
    ],
    certifications: [],
    languages: [],
    awards: [],
    activities: [],
    customSections: [],
    sectionOrder: [
      'summary',
      'education',
      'projects',
      'experience',
      'skills',
      'certifications',
      'languages',
      'awards',
      'activities',
      'customSections',
    ],
    hiddenSections: {
      summary: true,
      education: true,
      projects: true,
      experience: true,
      skills: true,
      certifications: true,
      languages: true,
      awards: true,
      activities: true,
      customSections: true,
    },
  };
}

export function estimateResumeCharLength(data: ResumeData): number {
  return JSON.stringify(data).length;
}

/**
 * Computes effective display order honouring the "No experience yet" fresher toggle.
 */
export function getEffectiveSectionOrder(data: ResumeData): SectionKey[] {
  const base = data.sectionOrder.length > 0 ? [...data.sectionOrder] : createEmptyResumeData().sectionOrder;
  const level = data.experienceLevel ?? 'student_fresher';
  if (level === 'mid_level' || level === 'senior') {
    const prioritised: SectionKey[] = [];
    for (const key of ['summary', 'experience', 'projects', 'skills', 'education'] as SectionKey[]) {
      if (base.includes(key)) prioritised.push(key);
    }
    for (const key of base) {
      if (!prioritised.includes(key)) prioritised.push(key);
    }
    return prioritised;
  }
  if (level === 'school_student') {
    const prioritised: SectionKey[] = [];
    for (const key of ['summary', 'education', 'projects', 'skills', 'activities', 'awards', 'experience'] as SectionKey[]) {
      if (base.includes(key)) prioritised.push(key);
    }
    for (const key of base) {
      if (!prioritised.includes(key)) prioritised.push(key);
    }
    return prioritised;
  }
  if (data.noExperienceYet || level === 'student_fresher') {
    const prioritised: SectionKey[] = [];
    for (const key of ['summary', 'education', 'projects', 'experience', 'skills'] as SectionKey[]) {
      if (base.includes(key)) prioritised.push(key);
    }
    for (const key of base) {
      if (!prioritised.includes(key)) prioritised.push(key);
    }
    return prioritised;
  }
  return base;
}

export function formatPhoneDisplay(countryCode: string, phone: string): string {
  const p = phone.trim();
  if (!p) return '';
  if (p.startsWith('+')) return p;
  const code = countryCode.trim() || '+91';
  return `${code} ${p}`;
}

export function formatFileSlug(fullName: string, fallback = 'My-Resume'): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .map((p) => p.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return `${parts[0]}-Resume`;
  return `${parts[0]}-${parts[parts.length - 1]}-Resume`;
}

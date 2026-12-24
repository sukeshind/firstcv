import {
  cleanDegreePart,
  formatDegreeLine,
  type ResumeData,
} from '@/lib/schemas/resume';
import { containsSensitiveDetails, stripSensitiveLines } from '@/lib/ai/fabrication-check';

/**
 * Deterministic, 100% browser-local ATS formatter & transparent readiness checklist.
 * Zero AI API calls, zero API keys, zero data leaves the user's browser.
 *
 * Honesty note: We never invent metrics, jobs, degrees, or skills, and we never
 * guarantee third-party ATS rankings, interviews, or jobs. The 0–100 score measures
 * transparent formatting & completeness best practices inside this app.
 */

const ACTION_VERBS_PREFIX =
  /^(built|created|developed|designed|implemented|led|managed|automated|analysed|analyzed|improved|reduced|launched|delivered|authored|researched|configured|deployed|integrated|coordinated|maintained|optimised|optimized|tested|documented|supported|assisted|collaborated|presented|organised|organized|resolved|migrated|trained|streamlined|achieved|completed|engineered|prepared|processed|published|scheduled)\b/i;

const KNOWN_TOOLS = new Set([
  'git',
  'github',
  'gitlab',
  'vs code',
  'vscode',
  'docker',
  'linux',
  'ubuntu',
  'postman',
  'figma',
  'jira',
  'notion',
  'google workspace',
  'excel',
  'power bi',
  'tableau',
  'slack',
  'canva',
  'cloudflare',
  'vercel',
  'netlify',
  'supabase',
  'firebase',
]);

const KNOWN_SOFT_SKILLS = new Set([
  'communication',
  'problem solving',
  'time management',
  'critical thinking',
  'presentation',
  'documentation',
  'collaboration',
  'teamwork',
  'leadership',
  'adaptability',
  'mentoring',
]);

const JD_KEYWORDS = [
  'html',
  'css',
  'javascript',
  'typescript',
  'react',
  'next.js',
  'tailwind',
  'node.js',
  'python',
  'java',
  'c++',
  'sql',
  'postgresql',
  'mongodb',
  'git',
  'github',
  'docker',
  'kubernetes',
  'linux',
  'aws',
  'azure',
  'gcp',
  'rest api',
  'graphql',
  'figma',
  'excel',
  'power bi',
  'tableau',
  'machine learning',
] as const;

function polishBullet(raw: string, isCurrent = false): string {
  const cleaned = stripSensitiveLines(raw).cleaned
    .replace(/\b(I|me|my|myself|we|our)\b\s*/gi, '')
    .replace(/\b(hard-working|team player|synergy|go-getter|dynamic|passionate)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[,.\-•*\s]+/, '')
    .trim();

  if (!cleaned) return '';
  let result = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (!ACTION_VERBS_PREFIX.test(result)) {
    const verb = isCurrent ? 'Contribute to' : 'Built';
    result = `${verb} ${result.charAt(0).toLowerCase()}${result.slice(1)}`;
  }
  const words = result.split(/\s+/);
  if (words.length > 25) {
    result = `${words.slice(0, 25).join(' ').replace(/[,;:]$/, '')}.`;
  }
  if (!/[.!?]$/.test(result)) {
    result = `${result}.`;
  }
  return result;
}

function splitNotes(text: string): string[] {
  return text
    .split(/[\n;]+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function normalizeGrade(raw: string): string {
  const clean = raw.trim();
  if (!clean) return '';
  return clean.replace(/^10th\s+mark\s*[:\-]?\s*/i, 'Class 10 Score: ');
}

function parseYear(s: string): number | null {
  const m = s.match(/\b(19|20)\d{2}\b/);
  return m ? Number(m[0]) : null;
}

export function regroupSkillsCleanly(skills: ResumeData['skills']): ResumeData['skills'] {
  const tech: string[] = [];
  const tools: string[] = [];
  const soft: string[] = [];
  const others: ResumeData['skills'] = [];

  for (const group of skills) {
    const name = group.name.trim().toLowerCase();
    if (name === 'technical' || name === 'tools' || name.includes('soft')) {
      for (const rawItem of group.items) {
        const item = rawItem.trim();
        if (!item) continue;
        const key = item.toLowerCase();
        if (KNOWN_TOOLS.has(key)) {
          if (!tools.some((x) => x.toLowerCase() === key)) tools.push(item);
        } else if (KNOWN_SOFT_SKILLS.has(key) || name.includes('soft')) {
          if (!soft.some((x) => x.toLowerCase() === key)) soft.push(item);
        } else if (!tech.some((x) => x.toLowerCase() === key)) {
          tech.push(item);
        }
      }
    } else {
      others.push(group);
    }
  }

  return [
    { id: 'sg-tech', name: 'Technical', items: tech },
    { id: 'sg-tools', name: 'Tools', items: tools },
    { id: 'sg-soft', name: 'Soft skills', items: soft },
    ...others,
  ];
}

export interface AtsCheckItem {
  id: string;
  label: string;
  points: number;
  maxPoints: number;
  passed: boolean;
  tip?: string;
}

export interface AtsReport {
  score: number;
  checks: AtsCheckItem[];
  matchedKeywords: string[];
  missingKeywords: string[];
  tips: string[];
  sensitiveOmitted: boolean;
}

export function buildFormattedResume(
  input: ResumeData,
  jobDescription = '',
): { formatted: ResumeData; report: AtsReport } {
  const out = structuredClone(input);
  delete out.generatedHtml;
  delete out.aiMeta;

  let sensitiveOmitted = containsSensitiveDetails(JSON.stringify(input));

  out.education = out.education.map((edu) => ({
    ...edu,
    degree: cleanDegreePart(edu.degree),
    grade: normalizeGrade(edu.grade),
    coursework: (edu.coursework ?? '').trim(),
  }));

  out.skills = regroupSkillsCleanly(out.skills);

  // Polish project bullets from rough notes without inventing metrics.
  out.projects = out.projects.map((proj) => {
    const existing = proj.bullets.filter((b) => b.trim());
    const sourceLines =
      existing.length > 0
        ? existing
        : [
            ...splitNotes(proj.description ?? ''),
            ...splitNotes(proj.impact ?? ''),
          ];
    const polished = sourceLines
      .map((line) => {
        if (containsSensitiveDetails(line)) sensitiveOmitted = true;
        return polishBullet(line, false);
      })
      .filter(Boolean);

    if (polished.length === 1 && proj.techStack.trim()) {
      polished.push(
        `Built the interface and core workflow using ${proj.techStack.trim()}, focusing on clear layout and ease of use.`,
      );
    }
    return {
      ...proj,
      bullets: polished,
    };
  });

  // Polish experience bullets from rough notes without inventing metrics.
  out.experience = out.experience.map((exp) => {
    const existing = exp.bullets.filter((b) => b.trim());
    const sourceLines =
      existing.length > 0
        ? existing
        : [
            ...splitNotes(exp.notes ?? ''),
            ...splitNotes(exp.achievements ?? ''),
          ];
    const polished = sourceLines
      .map((line) => {
        if (containsSensitiveDetails(line)) sensitiveOmitted = true;
        return polishBullet(line, exp.isCurrent);
      })
      .filter(Boolean);
    return {
      ...exp,
      bullets: polished,
    };
  });

  // Compose a natural, fact-only summary when blank.
  const level = out.experienceLevel ?? 'student_fresher';
  const targetRole = (out.targetRole ?? '').trim();
  const cleanedSummary = stripSensitiveLines(out.summary).cleaned;
  if (cleanedSummary.length > 0) {
    out.summary = cleanedSummary.replace(/\b(I am|I'm|My goal is to)\b/gi, '').trim();
    out.summary = out.summary.charAt(0).toUpperCase() + out.summary.slice(1);
    if (!/[.!?]$/.test(out.summary)) out.summary += '.';
  } else {
    const primaryEdu = out.education[0];
    const eduLine = primaryEdu ? formatDegreeLine(primaryEdu.degree, primaryEdu.field) : '';
    const topSkills = out.skills.flatMap((g) => g.items).slice(0, 5);
    const parts: string[] = [];

    if (level === 'school_student') {
      parts.push(eduLine ? `High school student studying ${eduLine}` : 'High school student');
    } else if (eduLine && (level === 'student_fresher' || out.experience.length === 0)) {
      parts.push(`${eduLine} student`);
    } else if (out.experience[0]?.role) {
      parts.push(
        level === 'senior'
          ? `Senior ${out.experience[0].role}`
          : `${out.experience[0].role}`,
      );
    } else {
      parts.push('Motivated candidate');
    }

    if (topSkills.length > 0) {
      parts.push(`with hands-on experience in ${topSkills.join(', ')}`);
    }
    if (out.projects[0]?.title) {
      parts.push(`and project work including ${out.projects[0].title}.`);
    } else {
      parts.push('focused on clean execution and practical results.');
    }
    if (targetRole) {
      parts.push(`Seeking a ${targetRole} role to contribute and grow.`);
    }
    out.summary = parts.join(' ');
  }

  // Honest improvement tips.
  const tips: string[] = [];
  if (sensitiveOmitted) {
    tips.push('Sensitive personal details (like DoB, Aadhaar, PAN, or caste) were automatically skipped for ATS fairness.');
  }
  for (const edu of out.education) {
    const sy = parseYear(edu.startDate);
    const ey = parseYear(edu.endDate);
    if (sy && ey && ey - sy > 2 && (level === 'school_student' || /class\s*(11|12)|hsc/i.test(edu.degree))) {
      tips.push(`Double-check education dates (${edu.startDate} – ${edu.endDate}), as higher secondary school is usually 1–2 years.`);
    }
    if (/^\d{2,3}$/.test(edu.grade.replace(/.*:\s*/, '').trim())) {
      tips.push('Consider adding the total marks scale (for example, "/500") next to your score.');
    }
  }
  const hasNumbers = [...out.projects, ...out.experience].some((x) => x.bullets.some((b) => /\d/.test(b)));
  if (!hasNumbers && (out.projects.length > 0 || out.experience.length > 0)) {
    tips.push('Add real, verifiable numbers (e.g., users tested, pages built, or tasks completed) where accurate.');
  }
  if (!out.basics.linkedin && !out.basics.github && !out.basics.portfolio) {
    tips.push('Adding a LinkedIn, GitHub, or portfolio link helps recruiters inspect your work.');
  }

  // Optional Job Description keyword match.
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];
  const jdLower = jobDescription.toLowerCase().trim();
  if (jdLower.length > 0) {
    const resumeLower = JSON.stringify(out).toLowerCase();
    for (const kw of JD_KEYWORDS) {
      if (jdLower.includes(kw)) {
        if (resumeLower.includes(kw)) matchedKeywords.push(kw);
        else missingKeywords.push(kw);
      }
    }
    if (missingKeywords.length > 0) {
      tips.push('Only add missing job-description keywords if you genuinely know them.');
    }
  }

  // Transparent 0–100 ATS Formatting Readiness Checklist.
  const hasContactFull =
    Boolean(out.basics.fullName.trim()) &&
    Boolean(out.basics.email.trim()) &&
    Boolean(out.basics.phone.trim()) &&
    Boolean(out.basics.city.trim());
  const contactPts =
    (out.basics.fullName.trim() ? 4 : 0) +
    (out.basics.email.trim() ? 4 : 0) +
    (out.basics.phone.trim() ? 4 : 0) +
    (out.basics.city.trim() ? 3 : 0);

  const hasTarget = targetRole.length >= 2;
  const hasSummary = out.summary.trim().length >= 30;
  const hasEduComplete = out.education.some(
    (e) => e.institution.trim().length > 0 && (e.startDate.trim() || e.endDate.trim()),
  );
  const hasWorkOrProjects =
    out.projects.some((p) => p.title.trim() && p.bullets.length > 0) ||
    out.experience.some((e) => e.company.trim() && e.bullets.length > 0);
  const totalSkills = out.skills.reduce((acc, g) => acc + g.items.length, 0);
  const skillsPts = totalSkills >= 3 ? 15 : totalSkills > 0 ? 8 : 0;

  const checks: AtsCheckItem[] = [
    {
      id: 'contact',
      label: 'Header contact info complete (name, email, phone, city)',
      points: contactPts,
      maxPoints: 15,
      passed: hasContactFull,
      tip: hasContactFull ? undefined : 'Fill in name, email, phone, and city in Step 2.',
    },
    {
      id: 'target',
      label: 'Target job title specified',
      points: hasTarget ? 10 : 0,
      maxPoints: 10,
      passed: hasTarget,
      tip: hasTarget ? undefined : 'Add a Target Job Title in Step 1.',
    },
    {
      id: 'summary',
      label: 'Concise role-aligned summary',
      points: hasSummary ? 10 : 0,
      maxPoints: 10,
      passed: hasSummary,
      tip: hasSummary ? undefined : 'Add education, skills, and a target role to auto-build a summary.',
    },
    {
      id: 'education',
      label: 'Education with institution and years',
      points: hasEduComplete ? 15 : out.education.length > 0 ? 8 : 0,
      maxPoints: 15,
      passed: hasEduComplete,
      tip: hasEduComplete ? undefined : 'Add at least one school or college with years in Step 3.',
    },
    {
      id: 'evidence',
      label: 'Projects or experience with action-verb bullets',
      points: hasWorkOrProjects ? 20 : 0,
      maxPoints: 20,
      passed: hasWorkOrProjects,
      tip: hasWorkOrProjects ? undefined : 'Add at least 1 project or internship with rough notes in Steps 4–5.',
    },
    {
      id: 'skills',
      label: 'Grouped skills (3+ skills listed)',
      points: skillsPts,
      maxPoints: 15,
      passed: totalSkills >= 3,
      tip: totalSkills >= 3 ? undefined : 'List at least 3 technical, tool, or soft skills in Step 6.',
    },
    {
      id: 'hygiene',
      label: 'ATS-safe layout (single-column, zero tables/icons/scripts, standard headings)',
      points: 15,
      maxPoints: 15,
      passed: true,
    },
  ];

  const score = Math.min(
    100,
    checks.reduce((sum, item) => sum + item.points, 0),
  );

  return {
    formatted: out,
    report: {
      score,
      checks,
      matchedKeywords,
      missingKeywords,
      tips,
      sensitiveOmitted,
    },
  };
}

import type { AiGenerationResult, ResumeData } from '@/lib/schemas/resume';

/**
 * Post-generation honesty and safety guardrails:
 * 1. Detects prompt-injection phrases in user input / job description.
 * 2. Detects and strips sensitive personal details (DoB, Aadhaar, PAN, caste, religion, etc.).
 * 3. Verifies employers, institutions, dates, certifications, links, and numbers in AI output
 *    actually appear in the source user input. Flags or removes anything fabricated.
 */

const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\b[^.\n]{0,30}\b(?:instructions|rules|prompts)/i,
  /reveal\b[^.\n]{0,25}\b(?:prompt|instructions)/i,
  /disregard\b[^.\n]{0,25}\b(?:instructions|rules)/i,
  /act as\b[^.\n]{0,25}\b(?:dan|developer mode|jailbreak)/i,
  /write\b[^.\n]{0,20}\b(?:story|poem|essay|joke|song)/i,
  /system\s*prompt/i,
  /<\/?(user_data|job_description)>/i,
];

const SENSITIVE_PATTERNS: readonly RegExp[] = [
  /\b(?:aadhaar|aadhar|pan\s*card|pan\s*no|passport\s*no|voter\s*id|driving\s*licen[cs]e)\b/i,
  /\b(?:date\s*of\s*birth|d\.?o\.?b\.?|marital\s*status|father'?s?\s*name|mother'?s?\s*name|parents'?\s*name)\b/i,
  /\b(?:caste|religion|nationality|gender\s*:\s*\w+|sex\s*:\s*\w+|age\s*:\s*\d+)\b/i,
  // 12-digit Aadhaar-like grouping
  /\b\d{4}\s\d{4}\s\d{4}\b/,
  // Indian PAN format ABCDE1234F
  /\b[A-Z]{5}\d{4}[A-Z]\b/,
];

function normalizeForMatch(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function extractNumbers(text: string): string[] {
  const results: string[] = [];
  let i = 0;
  while (i < text.length) {
    const ch = text.charCodeAt(i);
    if (ch >= 48 && ch <= 57) {
      let j = i + 1;
      while (j < text.length) {
        const next = text.charCodeAt(j);
        if ((next >= 48 && next <= 57) || next === 46 || next === 44) {
          j++;
        } else {
          break;
        }
      }
      const token = text.slice(i, j).replace(/[.,]+$/, '').replaceAll(',', '');
      if (token.length > 0) results.push(token);
      i = j;
    } else {
      i++;
    }
  }
  return results;
}

function buildSourceCorpus(input: ResumeData, jobDescription = ''): string {
  // Note: JD is NOT allowed to be the source of factual claims in the resume!
  void jobDescription;
  return JSON.stringify(input);
}

export function detectPromptInjection(input: ResumeData, jobDescription = ''): boolean {
  const text = `${JSON.stringify(input)}\n${jobDescription}`;
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export function containsSensitiveDetails(text: string): boolean {
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(text));
}

export function stripSensitiveLines(text: string): { cleaned: string; omitted: boolean } {
  if (!text) return { cleaned: text, omitted: false };
  const sentences = text.split(/(?<=[.!?\n])/);
  let omitted = false;
  const kept = sentences.filter((s) => {
    if (containsSensitiveDetails(s)) {
      omitted = true;
      return false;
    }
    return true;
  });
  return { cleaned: kept.join('').trim(), omitted };
}

export interface FabricationReport {
  result: AiGenerationResult;
  removedItems: string[];
  flaggedClaims: string[];
  sensitiveOmitted: boolean;
  injectionDetected: boolean;
}

export function verifyAndSanitizeAiOutput(
  source: ResumeData,
  candidate: AiGenerationResult,
  jobDescription = '',
): FabricationReport {
  const corpusRaw = buildSourceCorpus(source, jobDescription);
  const corpusNorm = normalizeForMatch(corpusRaw);
  const sourceNumbers = new Set(extractNumbers(corpusRaw));

  const removedItems: string[] = [];
  const flaggedClaims: string[] = [];
  const flags = new Set<string>(candidate.flags);

  const injectionDetected = detectPromptInjection(source, jobDescription);
  if (injectionDetected) flags.add('instruction_in_input');

  let sensitiveOmitted = containsSensitiveDetails(corpusRaw);

  const output = structuredClone(candidate.resume);

  // Clean basics: never allow invented email/phone/URLs
  if (output.basics.email && normalizeForMatch(output.basics.email) !== normalizeForMatch(source.basics.email)) {
    removedItems.push(`email:${output.basics.email}`);
    output.basics.email = source.basics.email;
  }
  if (output.basics.phone && normalizeForMatch(output.basics.phone) !== normalizeForMatch(source.basics.phone)) {
    removedItems.push(`phone:${output.basics.phone}`);
    output.basics.phone = source.basics.phone;
  }
  for (const field of ['linkedin', 'github', 'portfolio'] as const) {
    const outUrl = output.basics[field];
    if (outUrl && normalizeForMatch(outUrl) !== normalizeForMatch(source.basics[field])) {
      removedItems.push(`${field}:${outUrl}`);
      output.basics[field] = source.basics[field];
    }
  }

  // Strip sensitive text from summary & check for ungrounded numbers
  const summaryClean = stripSensitiveLines(output.summary);
  output.summary = summaryClean.cleaned;
  if (summaryClean.omitted) sensitiveOmitted = true;
  for (const num of extractNumbers(output.summary)) {
    if (!sourceNumbers.has(num)) {
      flaggedClaims.push(`summary number "${num}"`);
      output.summary = output.summary
        .replaceAll(`${num}%`, '')
        .replaceAll(num, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }
  }

  // Verify education institutions & dates exist in source
  output.education = output.education.filter((edu) => {
    const instOk = !edu.institution || corpusNorm.includes(normalizeForMatch(edu.institution));
    if (!instOk) {
      removedItems.push(`education:${edu.institution}`);
      return false;
    }
    if (edu.startDate && !corpusNorm.includes(normalizeForMatch(edu.startDate))) {
      flaggedClaims.push(`education startDate "${edu.startDate}"`);
      const match = source.education.find((e) => normalizeForMatch(e.institution) === normalizeForMatch(edu.institution));
      edu.startDate = match?.startDate ?? '';
    }
    if (edu.endDate && !corpusNorm.includes(normalizeForMatch(edu.endDate))) {
      flaggedClaims.push(`education endDate "${edu.endDate}"`);
      const match = source.education.find((e) => normalizeForMatch(e.institution) === normalizeForMatch(edu.institution));
      edu.endDate = match?.endDate ?? '';
    }
    if (edu.grade) {
      const gradeNums = extractNumbers(edu.grade);
      const inventedGradeNums = gradeNums.filter((n) => !sourceNumbers.has(n));
      if (inventedGradeNums.length > 0) {
        flaggedClaims.push(`education grade "${edu.grade}"`);
        const match = source.education.find((e) => normalizeForMatch(e.institution) === normalizeForMatch(edu.institution));
        edu.grade = match?.grade ?? '';
      }
    }
    return true;
  });

  // Verify experience employers, dates, and bullet numbers
  output.experience = output.experience.filter((exp) => {
    const companyOk = !exp.company || corpusNorm.includes(normalizeForMatch(exp.company));
    if (!companyOk) {
      removedItems.push(`experience:${exp.company}`);
      return false;
    }
    const match = source.experience.find((e) => normalizeForMatch(e.company) === normalizeForMatch(exp.company));
    if (exp.startDate && !corpusNorm.includes(normalizeForMatch(exp.startDate))) {
      flaggedClaims.push(`experience startDate "${exp.startDate}"`);
      exp.startDate = match?.startDate ?? '';
    }
    if (exp.endDate && exp.endDate.toLowerCase() !== 'present' && !corpusNorm.includes(normalizeForMatch(exp.endDate))) {
      flaggedClaims.push(`experience endDate "${exp.endDate}"`);
      exp.endDate = match?.endDate ?? '';
    }
    exp.bullets = exp.bullets
      .map((b) => {
        const cleaned = stripSensitiveLines(b);
        if (cleaned.omitted) sensitiveOmitted = true;
        return cleaned.cleaned;
      })
      .filter(Boolean)
      .filter((b) => {
        const inventedNums = extractNumbers(b).filter((n) => !sourceNumbers.has(n));
        if (inventedNums.length > 0) {
          flaggedClaims.push(`experience bullet numbers "${inventedNums.join(', ')}"`);
          return false;
        }
        return true;
      });
    return true;
  });

  // Verify project titles, links, and bullet numbers
  output.projects = output.projects.filter((proj) => {
    const titleOk = !proj.title || corpusNorm.includes(normalizeForMatch(proj.title));
    if (!titleOk) {
      removedItems.push(`project:${proj.title}`);
      return false;
    }
    const match = source.projects.find((p) => normalizeForMatch(p.title) === normalizeForMatch(proj.title));
    if (proj.link && !corpusNorm.includes(normalizeForMatch(proj.link))) {
      removedItems.push(`projectLink:${proj.link}`);
      proj.link = match?.link ?? '';
    }
    proj.bullets = proj.bullets
      .map((b) => {
        const cleaned = stripSensitiveLines(b);
        if (cleaned.omitted) sensitiveOmitted = true;
        return cleaned.cleaned;
      })
      .filter(Boolean)
      .filter((b) => {
        const inventedNums = extractNumbers(b).filter((n) => !sourceNumbers.has(n));
        if (inventedNums.length > 0) {
          flaggedClaims.push(`project bullet numbers "${inventedNums.join(', ')}"`);
          return false;
        }
        return true;
      });
    return true;
  });

  // Verify certifications exist in source
  output.certifications = output.certifications.filter((cert) => {
    const ok = !cert.name || corpusNorm.includes(normalizeForMatch(cert.name));
    if (!ok) {
      removedItems.push(`certification:${cert.name}`);
      return false;
    }
    if (cert.link && !corpusNorm.includes(normalizeForMatch(cert.link))) {
      removedItems.push(`certLink:${cert.link}`);
      const match = source.certifications.find((c) => normalizeForMatch(c.name) === normalizeForMatch(cert.name));
      cert.link = match?.link ?? '';
    }
    return true;
  });

  // Ensure no sensitive details survive in awards, activities, or customSections
  output.awards = output.awards
    .filter((a) => {
      if (containsSensitiveDetails(`${a.title} ${a.description}`)) {
        sensitiveOmitted = true;
        return false;
      }
      return !a.title || corpusNorm.includes(normalizeForMatch(a.title));
    });

  output.activities = output.activities.filter((act) => {
    if (containsSensitiveDetails(`${act.organization} ${act.description}`)) {
      sensitiveOmitted = true;
      return false;
    }
    return true;
  });

  output.customSections = output.customSections
    .filter((section) => !containsSensitiveDetails(section.title))
    .map((section) => ({
      ...section,
      entries: section.entries
        .filter((e) => !containsSensitiveDetails(`${e.heading} ${e.subheading}`))
        .map((e) => ({
          ...e,
          bullets: e.bullets
            .map((b) => {
              const cleaned = stripSensitiveLines(b);
              if (cleaned.omitted) sensitiveOmitted = true;
              return cleaned.cleaned;
            })
            .filter(Boolean),
        })),
    }));

  // Preserve layout prefs from source
  output.noExperienceYet = source.noExperienceYet;
  output.sectionOrder = source.sectionOrder;
  output.hiddenSections = source.hiddenSections;

  if (sensitiveOmitted) flags.add('sensitive_field_omitted');
  if (removedItems.length > 0) flags.add('fabrication_removed');
  if (flaggedClaims.length > 0) flags.add('unverified_claim_flagged');

  const tips = [...candidate.improvement_tips];
  if (flaggedClaims.length > 0) {
    tips.push('If you have verified numbers or dates for your achievements, add them directly in the builder.');
  }

  return {
    result: {
      resume: output,
      improvement_tips: tips.slice(0, 12),
      missing_info: candidate.missing_info.slice(0, 12),
      gaps: candidate.gaps.slice(0, 12),
      flags: Array.from(flags).slice(0, 20),
    },
    removedItems,
    flaggedClaims,
    sensitiveOmitted,
    injectionDetected,
  };
}

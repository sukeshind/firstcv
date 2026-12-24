import { describe, expect, it } from 'vitest';
import {
  cleanDegreePart,
  createEmptyResumeData,
  formatDegreeLine,
  formatFileSlug,
  getEffectiveSectionOrder,
  resumeDataSchema,
} from '@/lib/schemas/resume';
import { buildFormattedResume, regroupSkillsCleanly } from '@/lib/ats/formatter';
import { renderResumeTemplateHtml } from '@/lib/ats/templates';
import { sanitizeResumeHtml } from '@/lib/security/sanitize-html';
import { isSafeInternalRedirect, sanitizeHref } from '@/lib/validation/url';
import { SAMPLE_RESUMES } from '../fixtures/sample-resumes';

describe('URL & Redirect Security', () => {
  it('allows only http, https, and mailto URLs', () => {
    expect(sanitizeHref('https://github.com/test')).toBe('https://github.com/test');
    expect(sanitizeHref('http://example.com')).toBe('http://example.com/');
    expect(sanitizeHref('mailto:test@example.com')).toBe('mailto:test@example.com');
    const jsScheme = ['java', 'script:'].join('');
    expect(sanitizeHref(`${jsScheme}alert(1)`)).toBeNull();
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHref('https://user:pass@example.com')).toBeNull();
  });

  it('blocks open redirects', () => {
    expect(isSafeInternalRedirect('/build/review')).toBe('/build/review');
    expect(isSafeInternalRedirect('https://evil.com')).toBe('/dashboard');
    expect(isSafeInternalRedirect('//evil.com')).toBe('/dashboard');
  });
});

describe('Resume Schema & Degree Cleanup', () => {
  it('strips HTML tags and rejects dangerous URLs', () => {
    const data = createEmptyResumeData();
    data.basics.fullName = '<script>alert(1)</script>Ananya Rao';
    data.basics.email = 'ananya@example.com';
    const parsed = resumeDataSchema.safeParse(data);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.basics.fullName).not.toContain('<script>');
      expect(parsed.data.basics.fullName).toContain('Ananya Rao');
    }

    const bad = createEmptyResumeData();
    bad.basics.github = `${['java', 'script:'].join('')}alert(1)`;
    expect(resumeDataSchema.safeParse(bad).success).toBe(false);
  });

  it('cleans placeholder degrees and formats school classes cleanly without "in"', () => {
    expect(cleanDegreePart('None')).toBe('');
    expect(cleanDegreePart('N/A')).toBe('');
    expect(cleanDegreePart('nil')).toBe('');
    expect(cleanDegreePart('-')).toBe('');
    expect(formatDegreeLine('None', 'Computer Science')).toBe('Computer Science');
    expect(formatDegreeLine('Class 11', 'Computer Science')).toBe('Class 11 — Computer Science');
    expect(formatDegreeLine('B.E.', 'Computer Science')).toBe('B.E. in Computer Science');
  });

  it('formats download filenames cleanly', () => {
    expect(formatFileSlug('Ananya Rao')).toBe('Ananya-Rao-Resume');
    expect(formatFileSlug('Sukesh D')).toBe('Sukesh-D-Resume');
    expect(formatFileSlug('')).toBe('My-Resume');
  });
});

describe('Deterministic ATS Formatter & 100/100 Readiness Scorer', () => {
  it('scores a complete fresher profile 100/100 on ATS formatting readiness', () => {
    const { report } = buildFormattedResume(SAMPLE_RESUMES.fresher);
    expect(report.score).toBe(100);
    expect(report.checks.every((c) => c.passed)).toBe(true);
  });

  it('guides an incomplete profile with concrete checks and tips', () => {
    const { report } = buildFormattedResume(createEmptyResumeData());
    expect(report.score).toBeLessThan(100);
    expect(report.checks.some((c) => !c.passed && Boolean(c.tip))).toBe(true);
  });

  it('regroups misplaced skills into Technical, Tools, and Soft skills', () => {
    const grouped = regroupSkillsCleanly([
      { id: 'sg-tech', name: 'Technical', items: ['Git', 'Linux', 'Problem solving'] },
      { id: 'sg-tools', name: 'Tools', items: ['HTML', 'CSS', 'JS', 'GitHub'] },
      { id: 'sg-soft', name: 'Soft skills', items: ['Communication'] },
    ]);
    expect(grouped.find((g) => g.name === 'Technical')!.items).toEqual(['HTML', 'CSS', 'JS']);
    expect(grouped.find((g) => g.name === 'Tools')!.items).toEqual(['Git', 'Linux', 'GitHub']);
    expect(grouped.find((g) => g.name === 'Soft skills')!.items).toEqual([
      'Problem solving',
      'Communication',
    ]);
  });

  it('formats a school student profile cleanly, normalizes grades, expands thin projects, and flags dates', () => {
    const input = createEmptyResumeData();
    input.targetRole = 'Frontend Developer Intern';
    input.experienceLevel = 'school_student';
    input.basics = {
      fullName: 'Test Student',
      email: 'student@example.com',
      countryCode: '+91',
      phone: '9876543210',
      city: 'Cuddalore',
      state: 'Tamil Nadu',
      linkedin: '',
      github: 'https://github.com/example',
      portfolio: '',
    };
    input.education = [
      {
        id: 'e1',
        institution: 'Sample High School',
        degree: 'Class 11',
        field: 'Computer Science',
        startDate: '2026',
        endDate: '2029',
        grade: '10th Mark: 339',
        coursework: '',
        highlights: [],
      },
    ];
    input.projects = [
      {
        id: 'p1',
        title: 'First CV',
        techStack: 'HTML, CSS, JS',
        description: 'made a simple web app to generate formatted resumes',
        impact: '',
        link: '',
        startDate: '2025',
        endDate: '2025',
        bullets: [],
      },
    ];
    input.skills = [
      { id: 'sg-tech', name: 'Technical', items: ['HTML', 'CSS', 'JS'] },
      { id: 'sg-tools', name: 'Tools', items: ['Git'] },
      { id: 'sg-soft', name: 'Soft skills', items: ['Time management'] },
    ];

    const { formatted, report } = buildFormattedResume(input, 'Looking for HTML, CSS, React');
    const html = renderResumeTemplateHtml(formatted, 'corporate', 'orange');
    expect(report.score).toBe(100);
    expect(formatted.education[0]!.grade).toBe('Class 10 Score: 339');
    expect(formatted.projects[0]!.bullets.length).toBeGreaterThanOrEqual(2);
    expect(formatted.summary).toContain('High school student');
    expect(formatted.summary).toContain('Frontend Developer Intern');
    expect(html).toContain('Class 11 — Computer Science');
    expect(report.matchedKeywords).toContain('html');
    expect(report.missingKeywords).toContain('react');
    expect(report.tips.some((t) => t.includes('2026') && t.includes('2029'))).toBe(true);
  });

  it('prioritises Education/Projects for school students and Experience for senior roles', () => {
    const school = createEmptyResumeData();
    school.experienceLevel = 'school_student';
    const schoolOrder = getEffectiveSectionOrder(school);
    expect(schoolOrder.indexOf('education')).toBeLessThan(schoolOrder.indexOf('experience'));

    const senior = createEmptyResumeData();
    senior.experienceLevel = 'senior';
    senior.noExperienceYet = false;
    const seniorOrder = getEffectiveSectionOrder(senior);
    expect(seniorOrder.indexOf('experience')).toBeLessThan(seniorOrder.indexOf('education'));
  });
});

describe('HTML/CSS Sanitization', () => {
  it('strips scripts, iframes, SVGs, images, event handlers, CSS @import/url(), and dangerous hrefs', () => {
    const jsScheme = ['java', 'script:'].join('');
    const dirty = `<!DOCTYPE html><html><head>
      <link rel="stylesheet" href="https://evil.example/a.css" />
      <style>@import url("https://evil.example/x.css"); body { background: url(https://evil.example/bg.png); }</style>
    </head><body>
      <script>alert(1)</script>
      <iframe src="https://evil.example"></iframe>
      <img src="x" onerror="alert(1)" />
      <svg onload="alert(1)"><circle /></svg>
      <a href="${jsScheme}alert(1)">Bad</a>
      <a href="mailto:sukeshd.me@gmail.com">Email</a>
      <a href="https://github.com/example">GitHub</a>
    </body></html>`;

    const clean = sanitizeResumeHtml(dirty);
    expect(clean).not.toMatch(/<script|<iframe|<img|<svg|<link|onerror|onload|@import|evil\.example/i);
    expect(clean).not.toContain(jsScheme);
    expect(clean).toContain('mailto:sukeshd.me@gmail.com');
    expect(clean).toContain('https://github.com/example');
  });
});

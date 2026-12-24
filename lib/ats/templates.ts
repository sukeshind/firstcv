import {
  cleanDegreePart,
  formatDegreeLine,
  formatPhoneDisplay,
  getEffectiveSectionOrder,
  type ResumeData,
  type SectionKey,
} from '@/lib/schemas/resume';
import { escapeHtml, sanitizeResumeHtml } from '@/lib/security/sanitize-html';
import { displayCleanUrl, sanitizeHref } from '@/lib/validation/url';

/**
 * Built-in, open-source, single-column ATS-safe A4 HTML + CSS resume templates.
 * Zero tables, zero scripts, zero external fonts/images/CDNs, exact @media print A4 rules.
 */

export const ATS_TEMPLATE_IDS = ['corporate', 'minimal', 'academic', 'modern'] as const;
export type AtsTemplateId = (typeof ATS_TEMPLATE_IDS)[number];

export interface AtsTemplateMeta {
  id: AtsTemplateId;
  name: string;
  description: string;
  allowsAccent: boolean;
}

export const ATS_TEMPLATES: readonly AtsTemplateMeta[] = [
  {
    id: 'corporate',
    name: 'Corporate Clean',
    description: 'Left-aligned bold header, crisp section rules, clean sans-serif.',
    allowsAccent: true,
  },
  {
    id: 'minimal',
    name: 'Minimal ATS',
    description: 'Pure monochrome Arial, zero borders or color for maximum parser safety.',
    allowsAccent: false,
  },
  {
    id: 'academic',
    name: 'Academic / Campus',
    description: 'Times New Roman serif with centred header — classic for Indian schools & colleges.',
    allowsAccent: true,
  },
  {
    id: 'modern',
    name: 'Modern Crisp',
    description: 'Refined sans-serif with subtle accent header rule and compact A4 density.',
    allowsAccent: true,
  },
] as const;

export const ATS_ACCENTS = [
  { id: 'black', label: 'Black', hex: '#111115', swatch: '#0B0B0F' },
  { id: 'slate', label: 'Slate', hex: '#334155', swatch: '#334155' },
  { id: 'navy', label: 'Navy', hex: '#1E3A5F', swatch: '#1E3A5F' },
  { id: 'orange', label: 'Orange', hex: '#C2410C', swatch: '#FF6A1A' },
] as const;

export type AtsAccentId = (typeof ATS_ACCENTS)[number]['id'];

function resolveAccentHex(accent: string, allowsAccent: boolean): string {
  if (!allowsAccent) return '#111115';
  return ATS_ACCENTS.find((a) => a.id === accent)?.hex ?? '#111115';
}

function formatDateRange(start?: string, end?: string, isCurrent?: boolean): string {
  const s = (start ?? '').trim();
  const e = isCurrent ? 'Present' : (end ?? '').trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

function renderAnchor(href: string, label: string): string {
  const safe = sanitizeHref(href);
  if (!safe) return escapeHtml(label);
  if (safe.startsWith('mailto:')) {
    return `<a href="${escapeHtml(safe)}">${escapeHtml(label)}</a>`;
  }
  return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
}

const SECTION_TITLES: Record<SectionKey, string> = {
  summary: 'Summary',
  education: 'Education',
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Skills',
  certifications: 'Certifications',
  languages: 'Languages',
  awards: 'Awards and Achievements',
  activities: 'Clubs and Activities',
  customSections: 'Additional',
};

function buildTemplateCss(templateId: AtsTemplateId, accentHex: string): string {
  const isSerif = templateId === 'academic';
  const isMinimal = templateId === 'minimal';
  const isModern = templateId === 'modern';
  const font = isSerif
    ? '"Times New Roman", Georgia, Times, serif'
    : '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, Helvetica, sans-serif';
  const bodyPt = isSerif ? '10.6pt' : isModern ? '9.6pt' : '10pt';
  const pad = isModern ? '12mm 14mm' : '14mm 16mm';
  const h1Align = isSerif ? 'center' : 'left';
  const headerBorder = isMinimal
    ? 'margin-bottom: 10pt;'
    : isModern
      ? `padding-left: 10pt; border-left: 3pt solid ${accentHex}; margin-bottom: 12pt;`
      : `padding-bottom: 9pt; margin-bottom: 11pt; border-bottom: 1.5pt solid ${isSerif ? accentHex : '#141418'};`;
  const h2Style = isMinimal
    ? 'margin: 0 0 4pt 0; font-size: 10pt; font-weight: 700; text-transform: uppercase; color: #111115;'
    : `margin: 0 0 5pt 0; padding-bottom: 2pt; border-bottom: 0.75pt solid ${isSerif ? accentHex : '#c4c4cc'}; font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: ${accentHex};`;

  return `
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; background: #ffffff; color: #141418;
    font-family: ${font}; font-size: ${bodyPt}; line-height: 1.4;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .resume {
    width: 210mm; min-height: 297mm; margin: 0 auto; padding: ${pad}; background: #ffffff;
  }
  header { text-align: ${h1Align}; ${headerBorder} }
  h1 {
    margin: 0 0 4pt 0; font-size: ${isSerif ? '20pt' : '21pt'}; line-height: 1.15;
    font-weight: 800; letter-spacing: -0.02em; color: ${isModern ? accentHex : '#0b0b0f'};
  }
  .contact { margin: 0; font-size: 9.2pt; color: #27272a; }
  .contact a, a { color: #141418; text-decoration: underline; text-underline-offset: 2px; }
  section { margin: 0 0 ${isModern ? '9.5pt' : '11pt'} 0; }
  h2 { ${h2Style} }
  p { margin: 0 0 3.5pt 0; }
  .entry { margin-bottom: ${isModern ? '5.5pt' : '7pt'}; break-inside: avoid; }
  .entry-head { font-size: ${bodyPt}; color: #0b0b0f; }
  .date { color: #3f3f46; font-weight: 500; }
  .meta { margin: 1pt 0 2.5pt 0; font-size: 9.1pt; color: #3f3f46; }
  .skill-row { margin: 0 0 2.5pt 0; }
  ul { margin: 2pt 0 0 0; padding-left: 15pt; }
  li { margin: 0 0 1.8pt 0; color: #1f2937; }
  @media print {
    @page { size: A4; margin: 0; }
    html, body { background: #ffffff; }
    .resume { width: 210mm; min-height: auto; margin: 0; padding: ${pad}; }
  }`.trim();
}

export function renderResumeTemplateHtml(
  data: ResumeData,
  templateId: AtsTemplateId = 'corporate',
  accent: string = 'orange',
): string {
  const meta = ATS_TEMPLATES.find((t) => t.id === templateId) ?? ATS_TEMPLATES[0]!;
  const accentHex = resolveAccentHex(accent, meta.allowsAccent);
  const b = data.basics;
  const fullName = b.fullName.trim() || 'Your Name';

  const contactParts: string[] = [];
  if (b.email.trim()) contactParts.push(renderAnchor(`mailto:${b.email.trim()}`, b.email.trim()));
  const phone = formatPhoneDisplay(b.countryCode, b.phone);
  if (phone) contactParts.push(escapeHtml(phone));
  const loc = [b.city.trim(), b.state.trim()].filter(Boolean).join(', ');
  if (loc) contactParts.push(escapeHtml(loc));
  if (b.linkedin.trim()) {
    contactParts.push(renderAnchor(b.linkedin, displayCleanUrl(b.linkedin) || 'LinkedIn'));
  }
  if (b.github.trim()) {
    contactParts.push(renderAnchor(b.github, displayCleanUrl(b.github) || 'GitHub'));
  }
  if (b.portfolio.trim()) {
    contactParts.push(renderAnchor(b.portfolio, displayCleanUrl(b.portfolio) || 'Portfolio'));
  }

  const ordered = getEffectiveSectionOrder(data).filter((k) => data.hiddenSections[k] !== false);
  const sections: string[] = [];

  for (const key of ordered) {
    const heading = `<h2>${escapeHtml(SECTION_TITLES[key])}</h2>`;
    switch (key) {
      case 'summary':
        if (data.summary.trim()) {
          sections.push(`<section>${heading}<p>${escapeHtml(data.summary.trim())}</p></section>`);
        }
        break;
      case 'education':
        if (data.education.length > 0) {
          const items = data.education.map((edu) => {
            const inst = cleanDegreePart(edu.institution);
            const deg = formatDegreeLine(edu.degree, edu.field);
            const dates = formatDateRange(edu.startDate, edu.endDate);
            const head = [inst, deg].filter(Boolean).join(' — ');
            const metaBits: string[] = [];
            if (edu.grade.trim()) metaBits.push(`Grade: ${edu.grade.trim()}`);
            if (edu.coursework?.trim()) metaBits.push(`Coursework: ${edu.coursework.trim()}`);
            const bullets = edu.highlights
              .filter((h) => h.trim())
              .map((h) => `<li>${escapeHtml(h.trim())}</li>`)
              .join('');
            return `<div class="entry">
              <div class="entry-head"><strong>${escapeHtml(head || 'Education')}</strong>${dates ? ` <span class="date">| ${escapeHtml(dates)}</span>` : ''}</div>
              ${metaBits.length > 0 ? `<p class="meta">${escapeHtml(metaBits.join(' · '))}</p>` : ''}
              ${bullets ? `<ul>${bullets}</ul>` : ''}
            </div>`;
          });
          sections.push(`<section>${heading}${items.join('')}</section>`);
        }
        break;
      case 'projects':
        if (data.projects.length > 0) {
          const items = data.projects.map((p) => {
            const dates = formatDateRange(p.startDate, p.endDate);
            const linkLabel = displayCleanUrl(p.link);
            const lines =
              p.bullets.filter((x) => x.trim()).length > 0
                ? p.bullets.filter((x) => x.trim())
                : [p.description ?? '', p.impact ?? ''].filter((x) => x.trim());
            const bullets = lines.map((line) => `<li>${escapeHtml(line.trim())}</li>`).join('');
            return `<div class="entry">
              <div class="entry-head"><strong>${escapeHtml(p.title.trim() || 'Project')}</strong>${dates ? ` <span class="date">| ${escapeHtml(dates)}</span>` : ''}</div>
              ${p.techStack.trim() ? `<p class="meta"><em>${escapeHtml(p.techStack.trim())}</em>${linkLabel ? ` · ${renderAnchor(p.link, linkLabel)}` : ''}</p>` : linkLabel ? `<p class="meta">${renderAnchor(p.link, linkLabel)}</p>` : ''}
              ${bullets ? `<ul>${bullets}</ul>` : ''}
            </div>`;
          });
          sections.push(`<section>${heading}${items.join('')}</section>`);
        }
        break;
      case 'experience':
        if (data.experience.length > 0) {
          const items = data.experience.map((exp) => {
            const dates = formatDateRange(exp.startDate, exp.endDate, exp.isCurrent);
            const head = [exp.role.trim(), exp.company.trim()].filter(Boolean).join(' — ');
            const lines =
              exp.bullets.filter((x) => x.trim()).length > 0
                ? exp.bullets.filter((x) => x.trim())
                : [exp.notes ?? '', exp.achievements ?? ''].filter((x) => x.trim());
            const bullets = lines.map((line) => `<li>${escapeHtml(line.trim())}</li>`).join('');
            return `<div class="entry">
              <div class="entry-head"><strong>${escapeHtml(head || 'Role')}</strong>${exp.location.trim() ? `, ${escapeHtml(exp.location.trim())}` : ''}${dates ? ` <span class="date">| ${escapeHtml(dates)}</span>` : ''}</div>
              ${bullets ? `<ul>${bullets}</ul>` : ''}
            </div>`;
          });
          sections.push(`<section>${heading}${items.join('')}</section>`);
        }
        break;
      case 'skills': {
        const nonEmpty = data.skills.filter((g) => g.items.length > 0);
        if (nonEmpty.length > 0) {
          const rows = nonEmpty
            .map(
              (g) =>
                `<p class="skill-row"><strong>${escapeHtml(g.name)}:</strong> ${escapeHtml(g.items.join(', '))}</p>`,
            )
            .join('');
          sections.push(`<section>${heading}${rows}</section>`);
        }
        break;
      }
      case 'certifications':
        if (data.certifications.length > 0) {
          const bullets = data.certifications
            .map((c) => {
              const parts = [c.name.trim(), c.issuer.trim(), c.date.trim()].filter(Boolean).join(' — ');
              const linkLabel = displayCleanUrl(c.link);
              return `<li>${escapeHtml(parts)}${linkLabel ? ` (${renderAnchor(c.link, linkLabel)})` : ''}</li>`;
            })
            .join('');
          sections.push(`<section>${heading}<ul>${bullets}</ul></section>`);
        }
        break;
      case 'languages':
        if (data.languages.length > 0) {
          const line = data.languages.map((l) => `${l.name} (${l.proficiency})`).join(', ');
          sections.push(`<section>${heading}<p>${escapeHtml(line)}</p></section>`);
        }
        break;
      case 'awards':
        if (data.awards.length > 0) {
          const bullets = data.awards
            .map((a) => {
              const head = [a.title.trim(), a.issuer.trim(), a.date.trim()].filter(Boolean).join(' — ');
              return `<li><strong>${escapeHtml(head)}</strong>${a.description.trim() ? `: ${escapeHtml(a.description.trim())}` : ''}</li>`;
            })
            .join('');
          sections.push(`<section>${heading}<ul>${bullets}</ul></section>`);
        }
        break;
      case 'activities':
        if (data.activities.length > 0) {
          const bullets = data.activities
            .map((act) => {
              const dates = formatDateRange(act.startDate, act.endDate);
              const head = [act.role.trim(), act.organization.trim()].filter(Boolean).join(' — ');
              return `<li><strong>${escapeHtml(head)}</strong>${dates ? ` (${escapeHtml(dates)})` : ''}${act.description.trim() ? `: ${escapeHtml(act.description.trim())}` : ''}</li>`;
            })
            .join('');
          sections.push(`<section>${heading}<ul>${bullets}</ul></section>`);
        }
        break;
      case 'customSections':
        for (const cs of data.customSections) {
          if (!cs.title.trim() || cs.entries.length === 0) continue;
          const entries = cs.entries
            .map((e) => {
              const head = [e.heading.trim(), e.subheading.trim()].filter(Boolean).join(' — ');
              const bullets = e.bullets
                .filter((x) => x.trim())
                .map((x) => `<li>${escapeHtml(x.trim())}</li>`)
                .join('');
              return `<div class="entry"><div class="entry-head"><strong>${escapeHtml(head)}</strong>${e.date.trim() ? ` <span class="date">| ${escapeHtml(e.date.trim())}</span>` : ''}</div>${bullets ? `<ul>${bullets}</ul>` : ''}</div>`;
            })
            .join('');
          sections.push(`<section><h2>${escapeHtml(cs.title.trim())}</h2>${entries}</section>`);
        }
        break;
    }
  }

  const raw = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(fullName)} — Resume</title>
<style>
${buildTemplateCss(meta.id, accentHex)}
</style>
</head>
<body>
  <main class="resume">
    <header>
      <h1>${escapeHtml(fullName)}</h1>
      ${contactParts.length > 0 ? `<p class="contact">${contactParts.join(' | ')}</p>` : ''}
    </header>
    ${sections.join('\n    ')}
  </main>
</body>
</html>`;

  return sanitizeResumeHtml(raw);
}

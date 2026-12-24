import {
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TextRun,
  convertInchesToTwip,
} from 'docx';
import {
  cleanDegreePart,
  formatDegreeLine,
  formatPhoneDisplay,
  getEffectiveSectionOrder,
  type ResumeData,
  type SectionKey,
} from '@/lib/schemas/resume';
import { displayCleanUrl, sanitizeHref } from '@/lib/validation/url';

/**
 * Single clean ATS-safe DOCX generator (no static multi-template system).
 * Hard rules:
 * - Single-column paragraphs and standard bullet lists ONLY.
 * - Zero tables, zero headers/footers, zero text boxes, zero images/icons.
 * - Safe URLs only (http, https, mailto).
 */

const FONT_NAME = 'Arial';
const BODY_HALF_PT = 20; // 10pt
const HEADING_HALF_PT = 20; // 10pt uppercase bold
const NAME_HALF_PT = 40; // 20pt bold
const ACCENT_HEX = 'C2410C';
const INK_HEX = '111115';
const MUTED_HEX = '3F3F46';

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

function formatDateRange(start?: string, end?: string, isCurrent?: boolean): string {
  const s = (start ?? '').trim();
  const e = isCurrent ? 'Present' : (end ?? '').trim();
  if (s && e) return `${s} - ${e}`;
  return s || e;
}

function run(text: string, opts?: { bold?: boolean; italics?: boolean; size?: number; color?: string }) {
  return new TextRun({
    text,
    font: FONT_NAME,
    size: opts?.size ?? BODY_HALF_PT,
    bold: opts?.bold ?? false,
    italics: opts?.italics ?? false,
    color: opts?.color ?? INK_HEX,
  });
}

function linkOrRun(rawHref: string, label: string, size = 18) {
  const safe = sanitizeHref(rawHref);
  if (!safe) return run(label, { size, color: MUTED_HEX });
  return new ExternalHyperlink({
    link: safe,
    children: [
      new TextRun({
        text: label,
        font: FONT_NAME,
        size,
        color: INK_HEX,
        underline: {},
      }),
    ],
  });
}

function sectionHeading(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 180, after: 70 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: 'C4C4CC', space: 2 },
    },
    children: [
      run(title.toUpperCase(), {
        bold: true,
        size: HEADING_HALF_PT,
        color: ACCENT_HEX,
      }),
    ],
  });
}

function bullet(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 36 },
    indent: { left: convertInchesToTwip(0.22), hanging: convertInchesToTwip(0.12) },
    children: [run(`• ${text}`)],
  });
}

export function buildResumeDocxDocument(data: ResumeData): Document {
  const children: Paragraph[] = [];
  const b = data.basics;

  // Name inside body (never in Word page header/footer).
  children.push(
    new Paragraph({
      spacing: { after: 50 },
      children: [run(b.fullName.trim() || 'Your Name', { bold: true, size: NAME_HALF_PT, color: INK_HEX })],
    }),
  );

  const contactItems: Array<TextRun | ExternalHyperlink> = [];
  const pushItem = (item: TextRun | ExternalHyperlink) => {
    if (contactItems.length > 0) {
      contactItems.push(run(' | ', { size: 18, color: MUTED_HEX }));
    }
    contactItems.push(item);
  };
  if (b.email.trim()) pushItem(linkOrRun(`mailto:${b.email.trim()}`, b.email.trim(), 18));
  const phone = formatPhoneDisplay(b.countryCode, b.phone);
  if (phone) pushItem(run(phone, { size: 18, color: MUTED_HEX }));
  const loc = [b.city.trim(), b.state.trim()].filter(Boolean).join(', ');
  if (loc) pushItem(run(loc, { size: 18, color: MUTED_HEX }));
  if (b.linkedin.trim()) pushItem(linkOrRun(b.linkedin, displayCleanUrl(b.linkedin) || 'LinkedIn', 18));
  if (b.github.trim()) pushItem(linkOrRun(b.github, displayCleanUrl(b.github) || 'GitHub', 18));
  if (b.portfolio.trim()) pushItem(linkOrRun(b.portfolio, displayCleanUrl(b.portfolio) || 'Portfolio', 18));

  if (contactItems.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 10, color: INK_HEX, space: 4 },
        },
        children: contactItems,
      }),
    );
  }

  const ordered = getEffectiveSectionOrder(data).filter((k) => data.hiddenSections[k] !== false);

  for (const key of ordered) {
    const title = SECTION_TITLES[key];

    switch (key) {
      case 'summary':
        if (data.summary.trim()) {
          children.push(sectionHeading(title));
          children.push(new Paragraph({ spacing: { after: 80 }, children: [run(data.summary.trim())] }));
        }
        break;

      case 'education':
        if (data.education.length > 0) {
          children.push(sectionHeading(title));
          for (const edu of data.education) {
            const inst = cleanDegreePart(edu.institution);
            const deg = formatDegreeLine(edu.degree, edu.field);
            const dates = formatDateRange(edu.startDate, edu.endDate);
            const head = [inst, deg].filter(Boolean).join(' - ');
            children.push(
              new Paragraph({
                spacing: { before: 40, after: 20 },
                children: [run(`${head}${dates ? ` | ${dates}` : ''}`, { bold: true })],
              }),
            );
            const metaBits: string[] = [];
            if (edu.grade.trim()) metaBits.push(`Grade: ${edu.grade.trim()}`);
            if (edu.coursework?.trim()) metaBits.push(`Coursework: ${edu.coursework.trim()}`);
            if (metaBits.length > 0) {
              children.push(
                new Paragraph({
                  spacing: { after: 28 },
                  children: [run(metaBits.join(' · '), { size: 18, color: MUTED_HEX })],
                }),
              );
            }
            for (const h of edu.highlights) {
              if (h.trim()) children.push(bullet(h.trim()));
            }
          }
        }
        break;

      case 'projects':
        if (data.projects.length > 0) {
          children.push(sectionHeading(title));
          for (const p of data.projects) {
            const dates = formatDateRange(p.startDate, p.endDate);
            children.push(
              new Paragraph({
                spacing: { before: 50, after: 20 },
                children: [run(`${p.title.trim()}${dates ? ` | ${dates}` : ''}`, { bold: true })],
              }),
            );
            const cleanLink = displayCleanUrl(p.link);
            if (p.techStack.trim() || cleanLink) {
              const metaChildren: Array<TextRun | ExternalHyperlink> = [];
              if (p.techStack.trim()) metaChildren.push(run(p.techStack.trim(), { italics: true, size: 18, color: MUTED_HEX }));
              if (p.techStack.trim() && cleanLink) metaChildren.push(run(' · ', { size: 18, color: MUTED_HEX }));
              if (cleanLink) metaChildren.push(linkOrRun(p.link, cleanLink, 18));
              children.push(new Paragraph({ spacing: { after: 24 }, children: metaChildren }));
            }
            const lines =
              p.bullets.filter((x) => x.trim()).length > 0
                ? p.bullets.filter((x) => x.trim())
                : [p.description ?? '', p.impact ?? ''].filter((x) => x.trim());
            for (const line of lines) children.push(bullet(line.trim()));
          }
        }
        break;

      case 'experience':
        if (data.experience.length > 0) {
          children.push(sectionHeading(title));
          for (const exp of data.experience) {
            const dates = formatDateRange(exp.startDate, exp.endDate, exp.isCurrent);
            const head = [exp.role.trim(), exp.company.trim()].filter(Boolean).join(' - ');
            children.push(
              new Paragraph({
                spacing: { before: 50, after: 20 },
                children: [
                  run(
                    `${head}${exp.location.trim() ? `, ${exp.location.trim()}` : ''}${dates ? ` | ${dates}` : ''}`,
                    { bold: true },
                  ),
                ],
              }),
            );
            const lines =
              exp.bullets.filter((x) => x.trim()).length > 0
                ? exp.bullets.filter((x) => x.trim())
                : [exp.notes ?? '', exp.achievements ?? ''].filter((x) => x.trim());
            for (const line of lines) children.push(bullet(line.trim()));
          }
        }
        break;

      case 'skills': {
        const nonEmpty = data.skills.filter((g) => g.items.length > 0);
        if (nonEmpty.length > 0) {
          children.push(sectionHeading(title));
          for (const g of nonEmpty) {
            children.push(
              new Paragraph({
                spacing: { after: 32 },
                children: [run(`${g.name}: `, { bold: true }), run(g.items.join(', '))],
              }),
            );
          }
        }
        break;
      }

      case 'certifications':
        if (data.certifications.length > 0) {
          children.push(sectionHeading(title));
          for (const c of data.certifications) {
            const parts = [c.name.trim(), c.issuer.trim(), c.date.trim()].filter(Boolean).join(' - ');
            const cleanLink = displayCleanUrl(c.link);
            children.push(
              new Paragraph({
                spacing: { after: 30 },
                indent: { left: convertInchesToTwip(0.22), hanging: convertInchesToTwip(0.12) },
                children: cleanLink
                  ? [run(`• ${parts} (`), linkOrRun(c.link, cleanLink, 19), run(')')]
                  : [run(`• ${parts}`)],
              }),
            );
          }
        }
        break;

      case 'languages':
        if (data.languages.length > 0) {
          children.push(sectionHeading(title));
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [run(data.languages.map((l) => `${l.name} (${l.proficiency})`).join(', '))],
            }),
          );
        }
        break;

      case 'awards':
        if (data.awards.length > 0) {
          children.push(sectionHeading(title));
          for (const a of data.awards) {
            const head = [a.title.trim(), a.issuer.trim(), a.date.trim()].filter(Boolean).join(' - ');
            children.push(bullet(a.description.trim() ? `${head}: ${a.description.trim()}` : head));
          }
        }
        break;

      case 'activities':
        if (data.activities.length > 0) {
          children.push(sectionHeading(title));
          for (const act of data.activities) {
            const dates = formatDateRange(act.startDate, act.endDate);
            const head = [act.role.trim(), act.organization.trim()].filter(Boolean).join(' - ');
            children.push(
              bullet(
                `${head}${dates ? ` (${dates})` : ''}${act.description.trim() ? `: ${act.description.trim()}` : ''}`,
              ),
            );
          }
        }
        break;

      case 'customSections':
        for (const cs of data.customSections) {
          if (!cs.title.trim() || cs.entries.length === 0) continue;
          children.push(sectionHeading(cs.title.trim()));
          for (const e of cs.entries) {
            const head = [e.heading.trim(), e.subheading.trim()].filter(Boolean).join(' - ');
            children.push(
              new Paragraph({
                spacing: { before: 30, after: 18 },
                children: [run(`${head}${e.date.trim() ? ` | ${e.date.trim()}` : ''}`, { bold: true })],
              }),
            );
            for (const line of e.bullets) {
              if (line.trim()) children.push(bullet(line.trim()));
            }
          }
        }
        break;
    }
  }

  return new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertInchesToTwip(8.27),
              height: convertInchesToTwip(11.69),
            },
            margin: {
              top: convertInchesToTwip(0.55),
              bottom: convertInchesToTwip(0.55),
              left: convertInchesToTwip(0.6),
              right: convertInchesToTwip(0.6),
            },
          },
        },
        children,
      },
    ],
  });
}

export async function renderResumeDocxBuffer(data: ResumeData): Promise<Uint8Array> {
  const doc = buildResumeDocxDocument(data);
  return Packer.toBuffer(doc);
}

export async function renderResumeDocxBlob(data: ResumeData): Promise<Blob> {
  const doc = buildResumeDocxDocument(data);
  return Packer.toBlob(doc);
}

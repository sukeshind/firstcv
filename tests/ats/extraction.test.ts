import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { ATS_TEMPLATES, renderResumeTemplateHtml } from '@/lib/ats/templates';
import { renderResumeDocxBuffer } from '@/lib/docx/render-resume-docx';
import { containsTableLayout, containsUnsafeMarkup } from '@/lib/security/sanitize-html';
import { SAMPLE_RESUMES } from '../fixtures/sample-resumes';

function stripTagsToText(html: string): string {
  return html
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

describe('ATS Extraction Test Suite (4 Open-Source Templates + DOCX)', () => {
  const datasets = Object.entries(SAMPLE_RESUMES);

  for (const tpl of ATS_TEMPLATES) {
    for (const [datasetName, sample] of datasets) {
      it(`HTML ${tpl.id} / ${datasetName}: semantic single-column A4, zero tables/scripts`, () => {
        const html = renderResumeTemplateHtml(sample, tpl.id, 'orange');
        expect(html).toContain('<!DOCTYPE html>');
        expect(html).toContain('<header>');
        expect(html).toContain('<main class="resume">');
        expect(html).toContain('<section>');
        expect(html).toContain('<h1>');
        expect(html).toContain('<h2>');
        expect(html).toContain('@media print');
        expect(html).toContain('size: A4');
        expect(html).toContain(`mailto:${sample.basics.email}`);
        expect(containsTableLayout(html)).toBe(false);
        expect(containsUnsafeMarkup(html)).toBe(false);

        const text = stripTagsToText(html);
        expect(text).toContain(sample.basics.fullName);
        expect(text).toContain(sample.basics.email);
        for (const edu of sample.education) {
          expect(text).toContain(edu.institution);
        }
        for (const proj of sample.projects) {
          expect(text).toContain(proj.title);
        }
        for (const exp of sample.experience) {
          expect(text).toContain(exp.company);
        }
      });
    }
  }

  for (const [datasetName, sample] of datasets) {
    it(`DOCX ${datasetName}: zero tables, zero headers/footers, all content present`, async () => {
      const bytes = await renderResumeDocxBuffer(sample);
      const zip = await JSZip.loadAsync(bytes);
      const docXml = (await zip.file('word/document.xml')?.async('string')) ?? '';
      expect(docXml.length).toBeGreaterThan(200);
      expect(docXml).not.toContain('<w:tbl>');
      expect(zip.file(/^word\/header\d*\.xml$/)).toHaveLength(0);
      expect(zip.file(/^word\/footer\d*\.xml$/)).toHaveLength(0);
      expect(docXml).toContain(sample.basics.fullName);
      expect(docXml).toContain(sample.basics.email);
      for (const edu of sample.education) {
        expect(docXml).toContain(edu.institution);
      }
    });
  }
});

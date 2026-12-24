'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { ensureFullA4Document, sanitizeResumeHtml } from '@/lib/security/sanitize-html';
import { cn } from '@/lib/utils';

const A4_WIDTH_PX = 794; // 210mm at 96 dpi
const A4_MIN_HEIGHT_PX = 1123; // 297mm at 96 dpi

/**
 * Runs DOMPurify (full document) + pure CSS/href sanitizer pass on AI-generated HTML.
 * Never allows scripts, iframes, external resources, inline handlers, or unsafe URLs.
 */
export function sanitizeResumeHtmlClient(rawHtml: string): string {
  const preClean = ensureFullA4Document(rawHtml);
  if (!preClean || typeof window === 'undefined') return preClean;

  const purified = DOMPurify.sanitize(preClean, {
    WHOLE_DOCUMENT: true,
    ADD_TAGS: ['style', 'main', 'header', 'section', 'article', 'footer'],
    FORBID_TAGS: [
      'script',
      'iframe',
      'frame',
      'frameset',
      'object',
      'embed',
      'applet',
      'form',
      'input',
      'button',
      'textarea',
      'select',
      'base',
      'link',
      'svg',
      'math',
      'noscript',
      'template',
      'img',
      'video',
      'audio',
      'source',
      'canvas',
    ],
    FORBID_ATTR: [
      'onerror',
      'onload',
      'onclick',
      'onmouseover',
      'onfocus',
      'onblur',
      'onsubmit',
      'onanimationstart',
      'ontoggle',
      'srcdoc',
      'formaction',
      'action',
      'xlink:href',
    ],
    ALLOW_DATA_ATTR: false,
  });

  // Re-run pure sanitizer so <style> blocks and href schemes stay double-checked.
  return sanitizeResumeHtml(purified);
}

/**
 * Triggers native browser Print -> Save as PDF using a temporary hidden sandboxed iframe
 * (NO allow-scripts). Produces crisp vector A4 PDFs with real selectable ATS text and
 * clickable links identical to the preview.
 */
export function printResumeHtml(rawHtml: string): void {
  const safeHtml = sanitizeResumeHtmlClient(rawHtml);
  if (!safeHtml || typeof document === 'undefined') return;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('sandbox', 'allow-same-origin allow-modals');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '210mm';
  iframe.style.height = '297mm';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.border = '0';
  iframe.srcdoc = safeHtml;

  const cleanup = () => {
    setTimeout(() => {
      iframe.remove();
    }, 1000);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  document.body.appendChild(iframe);
}

interface ResumeHtmlViewerProps {
  html: string;
  title?: string;
  className?: string;
}

export function ResumeHtmlViewer({
  html,
  title = 'AI-generated resume preview',
  className,
}: ResumeHtmlViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [fitScale, setFitScale] = useState(0.85);
  const [zoomMode, setZoomMode] = useState<'fit' | 'manual'>('fit');
  const [manualZoom, setManualZoom] = useState(1);
  const [docHeight, setDocHeight] = useState(A4_MIN_HEIGHT_PX);

  const safeHtml = useMemo(() => sanitizeResumeHtmlClient(html), [html]);
  const scale = zoomMode === 'fit' ? fitScale : manualZoom;

  // Measure container width to fit A4 cleanly on desktop and 360px+ mobile screens.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const available = Math.max(260, el.clientWidth - 28);
      setFitScale(Math.min(1, Math.max(0.32, available / A4_WIDTH_PX)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keyboard zoom shortcuts (+ and -).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '+' || e.key === '=') {
        setZoomMode('manual');
        setManualZoom((z) => Math.min(2, Math.round((z + 0.1) * 10) / 10));
      } else if (e.key === '-') {
        setZoomMode('manual');
        setManualZoom((z) => Math.max(0.4, Math.round((z - 0.1) * 10) / 10));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleFrameLoad = () => {
    try {
      const h = iframeRef.current?.contentDocument?.documentElement?.scrollHeight;
      if (h && h >= A4_MIN_HEIGHT_PX) {
        setDocHeight(h);
      } else {
        setDocHeight(A4_MIN_HEIGHT_PX);
      }
    } catch {
      setDocHeight(A4_MIN_HEIGHT_PX);
    }
  };

  const percent = Math.round(scale * 100);

  return (
    <div
      className={cn(
        'glass-card flex flex-col overflow-hidden rounded-3xl border border-[var(--border)]',
        className,
      )}
    >
      {/* Zoom toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-solid)]/80 px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => {
              const next = Math.max(0.4, Math.round((scale - 0.1) * 10) / 10);
              setZoomMode('manual');
              setManualZoom(next);
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] text-[var(--fg)] hover:border-[#FF6A1A]"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-[48px] text-center text-xs font-bold tabular-nums text-[var(--fg)]">
            {percent}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => {
              const next = Math.min(2, Math.round((scale + 0.1) * 10) / 10);
              setZoomMode('manual');
              setManualZoom(next);
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] text-[var(--fg)] hover:border-[#FF6A1A]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoomMode('fit')}
            className={cn(
              'inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border px-3 text-xs font-semibold',
              zoomMode === 'fit'
                ? 'border-[#FF6A1A] bg-[#FF6A1A] text-[#0B0B0F]'
                : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]',
            )}
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Fit
          </button>
          <button
            type="button"
            onClick={() => {
              setZoomMode('manual');
              setManualZoom(1);
            }}
            className={cn(
              'inline-flex h-9 cursor-pointer items-center rounded-xl border px-3 text-xs font-semibold',
              zoomMode === 'manual' && manualZoom === 1
                ? 'border-[#FF6A1A] bg-[#FF6A1A] text-[#0B0B0F]'
                : 'border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]',
            )}
          >
            100%
          </button>
          <span className="hidden rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium text-[var(--fg-muted)] sm:inline">
            A4 · Sandboxed HTML
          </span>
        </div>
      </div>

      {/* Sandboxed A4 preview canvas */}
      <div
        ref={containerRef}
        className="relative flex-1 overflow-auto bg-[#1b1b22] p-3 sm:p-5"
      >
        <div
          className="mx-auto overflow-hidden rounded-sm bg-white shadow-2xl"
          style={{
            width: `${Math.round(A4_WIDTH_PX * scale)}px`,
            height: `${Math.round(docHeight * scale)}px`,
          }}
        >
          <iframe
            ref={iframeRef}
            title={title}
            srcDoc={safeHtml}
            sandbox="allow-same-origin"
            onLoad={handleFrameLoad}
            scrolling="no"
            style={{
              width: `${A4_WIDTH_PX}px`,
              height: `${docHeight}px`,
              border: '0',
              background: '#ffffff',
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              display: 'block',
            }}
          />
        </div>
      </div>
    </div>
  );
}

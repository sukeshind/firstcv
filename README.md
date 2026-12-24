# FirstCV

> **Build your ATS resume in just a minute.**  
> A free, open-source, privacy-first ATS resume builder for students, freshers, and professionals â€” **zero sign-in, zero API keys, zero backend required.**

![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)
![Zero API Keys](https://img.shields.io/badge/API%20Keys-None%20Required-111115.svg)
![Runs Locally](https://img.shields.io/badge/Storage-Browser%20localStorage-FF6A1A.svg)

## Why FirstCV?

Most "free" resume builders lock your download behind a login wall, watermark, or subscription. **FirstCV** runs **100% locally in your browser**:

- **No sign-in or accounts** â€” start building immediately.
- **No API keys or AI charges** â€” deterministic, honest, rule-based formatting engine.
- **4 Single-Column ATS-Safe A4 Templates:**
  - **Corporate Clean** â€” crisp sans-serif with subtle rules.
  - **Minimal ATS** â€” pure monochrome Arial for maximum parser safety.
  - **Academic / Campus** â€” Times New Roman serif with centred header.
  - **Modern Crisp** â€” refined sans-serif with left accent rule.
- **Transparent 0â€“100 ATS Formatting Readiness Checklist** â€” shows exact checks (contact completeness, target role, summary, education years, action-verb bullets, grouped skills, HTML hygiene) plus optional job-description keyword matching.
- **Instant Free Exports:** Save as **PDF (A4 print)**, **DOCX (Word)**, and self-contained **HTML**.
- **Built for Students & Freshers:** Dedicated **School Student**, **Student / Fresher**, **Mid-level**, and **Senior** modes that automatically prioritise the right sections.
- **Security & Privacy First:** Everything stays in `localStorage`. Generated HTML is sanitized with **DOMPurify** and rendered inside a **sandboxed `<iframe>`** (`sandbox="allow-same-origin"`, scripts blocked) under a strict CSP.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (strict)
- **Styling:** Tailwind CSS v4, glass-morphism UI, Light / Dark / System themes, self-hosted Inter font (`@fontsource-variable/inter`)
- **Validation:** Zod
- **Animation:** Motion + Lucide icons
- **Exports:** Native A4 `@media print` PDF, `docx` (Word, zero tables/headers/footers), self-contained HTML
- **Sanitization:** DOMPurify + pure CSS/HTML allowlist sanitizer
- **Testing:** Vitest + JSZip + Playwright + Axe
- **Deployment:** Cloudflare Pages / Workers (`vinext` + `@cloudflare/vite-plugin`), or any Node/Next.js host

## Quick Start (Zero Env Vars Needed!)

```bash
git clone https://github.com/sukeshind/firstcv.git
cd firstcv
npm install
npm run dev
```

Open `http://localhost:5173` (or the URL printed in your terminal). **No `.env` file or API keys needed.**

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Vite/vinext dev server |
| `npm run build` | Build production bundle (Cloudflare Workers / Pages) |
| `npm run typecheck` | Run strict TypeScript check |
| `npm run lint` | Run ESLint + security plugin |
| `npm run test` | Run Vitest unit & ATS extraction tests |
| `npm run security:check` | Scan source & built client assets for banned patterns or secrets |

## Deploy Anywhere

- **Cloudflare Pages / Workers:** `npm run build` outputs to `.cloudflare/output/v1/workers/default/`.
- **Vercel / Netlify:** Run `npm run build:next` with standard Next.js preset.

## Honest Disclaimer

FirstCV's **0â€“100 ATS Formatting Readiness Checklist** measures transparent best practices (single-column structure, selectable text, complete contact info, grouped skills, action verbs, zero tables/scripts/images). No resume tool can guarantee third-party ATS rankings, interviews, or job offers.

## License

MIT Â© 2026 [Sukesh D](mailto:sukeshd.me@gmail.com) ([Awatus](https://awatus.com))

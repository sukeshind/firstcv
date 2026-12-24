# FirstCV — Judgement Calls & Architecture Decisions (`DECISIONS.md`)

1. **Hosting Adapter: `vinext` on Cloudflare Workers (`cloudflare.config.ts` + `wrangler.jsonc`).**
   - Cloudflare's current Next.js guide recommends `vinext` over `@cloudflare/next-on-pages` (deprecated).
   - `@cloudflare/vite-plugin@2.2.3` requires typed `cloudflare.config.ts` (does not read `wrangler.jsonc`). We maintain `cloudflare.config.ts` for Vite/Cloudflare v2 builds and keep `wrangler.jsonc` aligned for Wrangler reference, with `compatibility_date: "2026-12-24"`, `compatibility_flags: ["nodejs_compat"]`, `observability.enabled: true`, and `observability.traces.enabled: true`.
   - Heavy PDF/DOCX generation runs entirely in the browser to stay well within Cloudflare Workers Free plan limits (10 ms CPU time, 64 MiB uncompressed bundle, 128 MB isolate memory).

2. **TypeScript Version Pinned to `5.9.3`.**
   - `eslint-config-next@16.5.3` enforces peer `typescript >=4.8.4 <6.1.0`. Pinning `typescript@5.9.3` avoids peer conflicts across ESLint, Vite 8, and `@react-pdf/renderer`. All package versions in `package.json` are exact-pinned (no `^`/`~`).

3. **Legal Draft Placeholders Gate (`config/legal.ts` + `scripts/check-legal-placeholders.mjs`).**
   - Every `[square-bracket]` placeholder from `docs/firstcv-legal-drafts.md` is preserved verbatim — zero operator details were fabricated.
   - Note: `hostingProvider` currently retains `[Vercel]` verbatim from the user's draft; flagged for update to `Cloudflare Workers` alongside all other placeholders before launch.
   - `npm run build` fails loudly while placeholders remain unless `ALLOW_LEGAL_PLACEHOLDERS=true` is explicitly set for staging/mock verification.

4. **Logo Icon Recreation.**
   - The uploaded logo reference (`assets/brand/firstcv-icon-reference.jpg`) contains a small sparkle watermark in the bottom-right corner. We authored clean watermark-free SVGs (`assets/brand/firstcv-icon.svg`, wordmarks) faithfully matching its squircle shape, rounded three-bar white "F", and glowing orange dot, and generated favicons (`16`, `32`, `180`, `192`, `512`), `manifest.webmanifest`, and `1200×630` `og-image.png`.

5. **Gemini Model Selection (Live Verified).**
   - Live API testing against Google AI (`generativelanguage.googleapis.com/v1beta/models`) showed `gemini-2.5-flash` returns HTTP 404 for new users and `gemini-3.7-flash`/`gemini-3.8-flash` returned HTTP 503 high-demand errors.
   - Default `GEMINI_MODEL` is set to **`gemini-3.5-flash`** (HTTP 200 verified) with **`gemini-3.5-flash-lite`** as `GEMINI_FALLBACK_MODEL` (HTTP 200 in ~1.6 s verified). Overridable via env vars without code changes.

6. **Rate Limiting Storage.**
   - Uses Supabase `rate_limit_events` table (with salted SHA-256 hash of `CF-Connecting-IP` only, never `X-Forwarded-For`) and `cleanup_rate_limit_events` RPC (30-day retention). Works across all Cloudflare Worker isolates globally without requiring paid Durable Objects or KV writes.

7. **PDF.js Worker Self-Hosted.**
   - Copied `pdf.worker.min.mjs` into `public/pdf/` so CSP stays strictly `worker-src 'self' blob:` with zero external CDN requests.

8. **No `dangerouslySetInnerHTML`.**
   - JSON-LD in `app/layout.tsx` passes static JSON via React `children` instead of `dangerouslySetInnerHTML`. Email addresses render client-side from split parts (`<SafeEmail />`).

9. **Local Tool Availability (Python / Docker).**
   - Neither `python` nor `docker` is installed on this Windows host. Static analysis, dependency auditing (`npm audit`), secret scanning, header verification, and Playwright/browser dynamic checks are implemented via Node scripts in `scripts/security-check.mjs`. OWASP ZAP Docker baseline scan will be explicitly flagged as unavailable locally unless Docker/ZAP is installed.

10. **Theme Default.**
    - Defaults to Dark (`#0B0B0F` hero look) with full Light (`#F5F5F7`) and System toggle persisted in `localStorage` and a first-party cookie.

11. **Brand / Copy Restraints.**
    - Zero invented testimonials, ratings, "trusted by" logos, user counts, awards, or guarantees of interviews/jobs/ATS proof. Uses "ATS-friendly" / "ATS-optimized".

12. **Self-Hosted Inter Font.**
    - `vinext` loads `next/font/google` from Google's CDN. To honour Section 4 ("self-hosted, no external requests") and keep CSP airtight, we self-host Inter via `@fontsource-variable/inter`.

13. **Split Public vs Server Env Schemas.**
    - Separated `lib/validation/public-env.ts` from `lib/validation/env.ts` after `npm run security:check` caught server env variable names inside a client chunk (zero actual values were leaked, and the split ensures client bundles never even reference server variable names).

14. **CSP `'wasm-unsafe-eval'` and `connect-src data:` for Client PDF Rendering.**
    - `@react-pdf/renderer` loads Yoga layout WASM from an inline `data:` URI in the browser. Our CSP adds `'wasm-unsafe-eval'` (which permits ONLY WebAssembly compilation — JavaScript `eval()` and `new Function()` stay strictly blocked) and `data:`/`blob:` in `connect-src`. Also removed deprecated `interest-cohort=()` from `Permissions-Policy`.

15. **Singleton `getServices()` Bundle.**
    - Cached the resolved `ServiceBundle` in `lib/services/index.ts` so React hooks/effects (notably `AuthProvider`) always hold a stable object reference and never re-trigger infinite auth refresh loops.

16. **Cloudflare Pages Advanced Mode Deployment (`_worker.js/` + `_routes.json`).**
    - Because the owner requested `firstcv.pages.dev`, we stage the `vinext` / `@cloudflare/vite-plugin` output from `.cloudflare/output/v1/workers/default/` into `.pages-dist/` (`assets/*`, `bundle/*` minus `*.map` inside `_worker.js/`, and BOM-free `_routes.json` excluding static asset paths) and deploy via `wrangler pages deploy`. Zero `@cloudflare/next-on-pages` is used.

17. **Gemini Structured JSON Output Contract & Normalisation (`lib/ai/gemini-client.ts`).**
    - Added an explicit `OUTPUT_SHAPE_INSTRUCTION` JSON contract so Gemini replaces generic template summaries with text tailored strictly to `<user_data>`, regroups misplaced skills (e.g., HTML/CSS/JS under `Technical`) without inventing skills, and leaves `degree` empty when only `"-"` is supplied. Added `fillResumeDefaults`, markdown-fence stripping, and UUID validation before inserting `ai_runs.resume_id`.

18. **Education Degree Line Formatting (`lib/pdf/render-resume-pdf.tsx` & `lib/docx/render-resume-docx.ts`).**
    - Added `cleanDegreePart` and `formatDegreeLine` so punctuation-only placeholders (e.g. `"-"`) never render as `"- - in Computer Science"` in either PDF or DOCX exports.

19. **ESLint Ignore for `.pages-dist/**`.**
    - Added `.pages-dist/**` to `eslint.config.mjs` so linting never scans staged Cloudflare Pages bundle chunks.

20. **Target-First 7-Step Builder, No Live A4 Preview While Typing & PII Stripping (`lib/ai/pii.ts`).**
    - Replaced the 12-step builder + live A4 preview pane with a calmer 7-step flow (`Target Context`, `Header`, `Education`, `Projects`, `Experience`, `Skills & Languages`, `Extras`). Added `school_student`, `student_fresher`, `mid_level`, and `senior` experience levels plus `targetRole`, `coursework`, rough project `description`/`impact`, and rough experience `notes`/`achievements`.
    - Removed the A4 preview while typing so users focus on raw facts; the A4 PDF & DOCX only render after Review & AI polish on `/build/result/[id]`.
    - Added `stripPiiForAi()` and `reinjectPrivateData()` so `basics` (name, email, phone, city/state, LinkedIn, GitHub, portfolio) and project/cert URLs are **never sent to Google Gemini** — saving tokens, boosting privacy, and guaranteeing contact info cannot be altered by the LLM. Updated `lib/ai/system-prompt.ts` accordingly.
    - Extended `cleanDegreePart()` to strip `None`, `N/A`, `nil`, `null`, `not applicable`, and `no degree` in addition to punctuation-only placeholders.

21. **Full-Context AI Code-Generated A4 HTML+CSS Resumes & Complete Template Removal.**
    - Per explicit product-owner specification (superseding Decision #20's PII-stripping rule and the earlier 5-template PDF system), static templates (`/templates`, `lib/templates/definitions.ts`, `@react-pdf/renderer`, `pdfjs-dist`, `template-thumbnail.tsx`, `pdf-canvas-viewer.tsx`) and `lib/ai/pii.ts` were **removed completely**.
    - After explicit unchecked DPDP/GDPR opt-in consent (`consentAccepted: true`, verified & audited server-side in Supabase `consents` inside `POST /api/generate`), the **entire user payload** is sent to Google Gemini (`maxOutputTokens: 8192`). Gemini returns a self-contained, single-column semantic A4 HTML+CSS document (`html`) with `@media print` rules alongside structured `resume` JSON (for DOCX export & inline edits).
    - **Security:** Generated HTML is sanitized server-side (`lib/security/sanitize-html.ts` stripping scripts, iframes, SVGs, external `<link>`/`<img>`/`@import`/`url(...)`, inline `on*` handlers, and unsafe `href` schemes) AND client-side with **DOMPurify** (`dompurify`), then rendered strictly inside `<iframe srcDoc={safeHtml} sandbox="allow-same-origin" />` (NO `allow-scripts`). Removing `@react-pdf/renderer` also allowed removing `'wasm-unsafe-eval'` from our CSP (`lib/security/headers.ts`).
    - **PDF export:** Uses native browser Print → Save as PDF from a hidden `sandbox="allow-same-origin allow-modals"` iframe (zero scripts), preserving crisp vector A4 `@media print` layout, real selectable ATS text, and clickable links. Also offers `.html` download and single-layout ATS-safe `.docx` export.
    - **Prompt quality:** Expands thin project descriptions into 2–3 grounded action-oriented bullets (zero fake metrics), formats school classes as `Class 11 — Computer Science` (never `in`), normalizes scores like `10th Mark: 339` cleanly without inventing denominators, and flags unusual date ranges (e.g., `2026 - 2029`) in `improvement_tips`.

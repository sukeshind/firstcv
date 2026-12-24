# Security Policy — FirstCV

FirstCV is built by Awatus. No online service can guarantee absolute security, and we appreciate responsible security research that helps protect our users.

## Reporting a Vulnerability

If you discover a security issue in FirstCV, please email **sukeshd.me@gmail.com** with:

- A clear description of the issue and potential impact.
- Steps to reproduce or a proof-of-concept (please test only against your own account and data; never access other users' data or disrupt the service).
- Any relevant headers, URLs, or screenshots (with personal data and secrets removed).

We aim to acknowledge reports within **48 hours** and provide status updates as we investigate and fix confirmed issues. Please do not publicly disclose a vulnerability before we have had a reasonable opportunity to resolve it.

## Scope & Safeguards

- All user resumes are protected by per-user access controls (Supabase Row Level Security).
- Resume content is excluded from server logs.
- Payment routes remain disabled behind a feature flag (`PAYMENTS_ENABLED=false`) until launch.
- Secrets are stored exclusively in server-side runtime secret stores and never shipped to client bundles.

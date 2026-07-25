# Security

## Report a vulnerability

Use a private [GitHub security advisory](https://github.com/vedantggwp/springpod-discovery-simulator/security/advisories/new). Do not put exploit details, credentials, or personal data in a public issue.

A useful report includes the affected route or component, impact, reproduction steps, and any suggested mitigation.

## Data flow

- The browser sends the selected scenario ID and interview transcript to `POST /api/chat`.
- The server validates the request, applies a per-client rate limit, and sends the conversation to OpenRouter.
- The app does not intentionally write interview transcripts to its own database.
- The browser stores the active transcript in `localStorage` for 30 minutes so the session can survive a refresh.
- Optional Supabase credentials load scenario content. The app falls back to bundled fictional scenarios when Supabase is unavailable.

Do not enter personal data, confidential client information, company secrets, or credentials. This repository is a practice simulator, not a system for real interviews or sensitive work.

## Credential boundaries

| Variable | Purpose | Browser-visible? |
|---|---|---|
| `OPENROUTER_API_KEY` | AI provider authentication and billing | No |
| `SUPABASE_SECRET_KEY` | Optional server-side database maintenance | No |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional scenario database URL | Yes, by design |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Optional RLS-constrained database access | Yes, by design |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | Optional shared rate limiting | No |

Server-only values must never use the `NEXT_PUBLIC_` prefix. The repository contains placeholders only; keep real values in `.env.local` or the deployment provider's encrypted environment settings.

## Implemented controls

- The chat route accepts JSON only.
- Scenario IDs are limited to 1–64 alphanumeric, hyphen, or underscore characters.
- Each request accepts at most 50 messages and 75,000 transcript characters.
- User messages are capped at 500 characters; assistant-history entries are capped at 8,000.
- Only user and assistant dialogue roles are accepted from the browser. Callers cannot add system instructions.
- Requests are limited to 20 per minute for the derived client identifier.
- Model output is rendered through React Markdown; links are restricted to `http` and `https`.
- Supabase migrations enable row-level security. Public clients can read scenarios but cannot read session or message rows.
- Development errors avoid logging request content or credentials.

## Accepted limitations

- There is no user authentication.
- The default rate limiter is in memory and scoped to one server instance. Configure Upstash for a multi-instance deployment.
- The client identifier comes from forwarded IP headers supplied by the hosting boundary; it is not an identity or abuse-proof signal.
- Model output is untrusted and variable. The prompt constraints reduce risk but do not prove safe or correct behaviour.
- Next.js 16.2.11 clears the direct framework advisories found during this review. `npm audit --omit=dev` still reports 12 affected packages: 7 low, 2 moderate, and 3 high. The high findings come from PostCSS and Sharp versions bundled by Next; the moderate and low chain comes from the legacy AI SDK. The app does not accept uploaded images or untrusted CSS, but these packages still need upstream patches or a tested SDK migration.
- The full audit, including development tools, reports 27 affected packages: 7 low, 2 moderate, and 18 high. The additional high findings sit in the ESLint, minimatch, and brace-expansion toolchain rather than the deployed app. Current fixes require major-version changes. Do not run `npm audit fix --force`.
- Third-party processing and retention are governed by the current OpenRouter and selected model-provider policies, not by this repository.

## Supabase

The optional database path uses row-level security:

| Table | Public read | Public write |
|---|---:|---:|
| `scenarios` | Yes | No |
| `sessions` | No | No |
| `messages` | No | No |

The applied migration is [`supabase/migrations/20260523125434_enable_rls_with_public_scenarios.sql`](supabase/migrations/20260523125434_enable_rls_with_public_scenarios.sql).

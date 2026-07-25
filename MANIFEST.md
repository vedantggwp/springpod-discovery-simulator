# Manifest

## Key Files

- `app/page.tsx` — client-side flow between the casebook, brief, and interview.
- `app/api/chat/route.ts` — request validation, rate limiting, scenario resolution, and OpenRouter streaming.
- `app/workbench/page.tsx` — public route for browser-only reliability checks.
- `app/globals.css` — global casebook palette, type, focus, and motion rules.
- `components/Lobby.tsx` — responsive fictional-case selection.
- `components/ClientBrief.tsx` — incomplete brief and interview start.
- `components/ChatRoom.tsx` — interview composition and discovery feedback.
- `components/chat/` — transcript, composer, header, brief modal, footer, and session state.
- `components/DetailsTracker.tsx` — transparent keyword-based topic coverage.
- `components/HintPanel.tsx` — timed and manual discovery prompts.
- `components/ReliabilityWorkbench.tsx` — prompt and response check interface.
- `lib/scenarios-data.json` — canonical fictional scenario records.
- `lib/scenarios.ts` — bundled scenario adapters and optional Supabase reads.
- `lib/scenarioContracts.ts` — explicit visible facts, hidden facts, reveal rules, and evidence.
- `lib/responseGuards.ts` — leakage, role, and format checks.
- `lib/evalScorers.ts` — prompt-risk and discovery-evidence checks.
- `lib/reliabilityWorkbench.ts` — workbench validation and report assembly.
- `lib/sessionStorage.ts` — 30-minute browser session persistence.
- `lib/rate-limit.ts` — in-memory or optional Upstash rate limiting.
- `lib/ai-config.ts` — OpenRouter model aliases and output limits.
- `lib/constants.ts` — request limits and shared client-response rules.
- `lib/supabase.ts` — optional browser and server database clients.
- `scripts/seed-scenarios.mjs` — idempotent scenario upsert.
- `scripts/migrate.mjs` — explicit database migration runner.
- `supabase/migrations/` — tracked row-level security policy.
- `.env.example` — credential-free environment contract.
- `README.md` — product, architecture, setup, limits, privacy, and provenance.
- `SECURITY.md` — data flow, trust boundaries, controls, and accepted risks.
- `docs/EVALS.md` — reliability-check behaviour and claim limits.
- `docs/RUNBOOK.md` — local and operational verification.
- `docs/DEPLOYMENT.md` — deployment environment and smoke checks.
- `docs/VERSIONING.md` — release and versioning policy.
- `docs/assets/` — sanitized screenshots used by the README.
- `CHANGELOG.md` — release history.
- `CONTRIBUTING.md` — local setup and contribution rules.

## Recent Changes

- 2026-07-25 — Integrated the Reliability Workbench with the simulator, replaced the old space/terminal presentation with a casebook-led interface, and removed stale internal planning material.
- 2026-07-25 — Rewrote the public documentation around the working product, setup path, verification, limitations, privacy, and exact Springpod claim boundary.
- 2026-07-25 — Added sanitized desktop, mobile, and workbench screenshots from the verified production build.

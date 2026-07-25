# Runbook

This is the minimum operating guide for a local or private deployment. It deliberately contains no account names, project identifiers, credentials, or deployment URLs.

## Local health check

~~~bash
npm ci
cp .env.example .env.local
npm run dev
~~~

Expected behaviour:

1. `http://localhost:3000` shows three fictional cases.
2. Each case opens an incomplete client brief.
3. Starting an interview shows the fictional client's opening message.
4. Without `OPENROUTER_API_KEY`, a submitted question returns a handled `NOT_CONFIGURED` error.
5. With a valid key, the client reply streams into the transcript.
6. `http://localhost:3000/workbench` runs its built-in leak example without an API key.

## Quality gate

~~~bash
npm test
npm run lint
npm run build
~~~

Run all three before a release or dependency update. Do not use `npm audit fix --force`; the current AI SDK needs a reviewed major migration.

## Environment contract

| Variable | Required | Scope |
|---|---:|---|
| `OPENROUTER_API_KEY` | For live replies | Server |
| `NEXT_PUBLIC_ENABLE_REMOTE_SCENARIOS` | No | Browser |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Browser and server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | No | Browser and server |
| `SUPABASE_SECRET_KEY` | Only for maintenance scripts | Server |
| `UPSTASH_REDIS_REST_URL` | No | Server |
| `UPSTASH_REDIS_REST_TOKEN` | No | Server |

The lobby and briefs use bundled scenario data by default. Set `NEXT_PUBLIC_ENABLE_REMOTE_SCENARIOS=true` with both public Supabase values to refresh them from the database. The chat route falls back to the bundled scenario prompt if Supabase is unavailable.

## Failure modes

### Lobby cannot load

- Check the browser console for a local render error.
- Confirm `lib/scenarios-data.json` is valid JSON.
- Remove partial Supabase public configuration: set both public values or neither.
- Restart the development server after changing environment values.

### Chat returns 503

- `NOT_CONFIGURED`: add `OPENROUTER_API_KEY` and restart.
- `AI_UNAVAILABLE`: check the OpenRouter account, selected model aliases, and provider status.
- Do not log the key or full transcript while debugging.

### Chat returns 429

The route allows 20 requests per minute for the derived client identifier. Wait for the `Retry-After` interval. For multi-instance hosting, configure both Upstash values; otherwise each instance keeps its own counter.

### Supabase is unavailable

No action is needed for the default fictional cases: the app falls back to the bundled JSON. If database-managed scenario updates are required, use the provider dashboard to restore the project, then confirm that only the `scenarios` table is publicly readable under RLS.

## Database maintenance

The repository includes an idempotent scenario seed and an RLS migration. These commands mutate the configured database, so confirm the target project before running them.

~~~bash
node scripts/seed-scenarios.mjs
node scripts/migrate.mjs
~~~

Keep real project references and credentials out of tracked files, shell history, screenshots, and support messages.

## Incident handling

1. Stop the affected deployment if active exposure is plausible.
2. Revoke or rotate the credential at its provider.
3. Remove the value from the current tree.
4. Inspect Git history and remote caches.
5. Rewrite published history only after explicit approval and coordination with every clone owner.
6. Validate a fresh clone with a secret scanner before restoring service.

Report repository vulnerabilities through the private route in [`SECURITY.md`](../SECURITY.md).

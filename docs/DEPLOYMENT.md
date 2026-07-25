# Deployment

## Public URL

Production: <https://springpod-discovery-simulator.vercel.app>

The production URL updates after changes are merged and promoted through Vercel. Feature branches should be verified on their Vercel preview URL before merge.

## Runtime

- Node.js 20.9 or newer
- Next.js App Router
- Vercel recommended

## Environment

Live interview replies require:

- `OPENROUTER_API_KEY`

Optional scenario storage and maintenance:

- `NEXT_PUBLIC_ENABLE_REMOTE_SCENARIOS=true`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`

Optional shared rate limiting:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

The workbench:

- `/workbench` does not require an API key for pasted prompt/response checks.
- The lobby uses bundled scenarios by default.
- Remote scenario refresh is opt-in with `NEXT_PUBLIC_ENABLE_REMOTE_SCENARIOS=true`.

## Verification Before Promotion

```bash
npm run test
npm run lint
npm run build
```

Preview smoke:

- `/` renders three client scenario cards.
- `/workbench` loads.
- **Load leak example** plus **Run checks** shows a hidden-fact leak.
- A too-long prompt shows a visible validation error.
- Privacy copy and limitations are visible.

## Rollback

Use the previous successful Vercel deployment if either route fails after promotion. These changes do not require a data migration.

# AI Spec Forge

## Vision

AI Spec Forge converts any product idea into a complete technical specification in minutes, so entrepreneurs can start development without spending weeks on documentation. It also generates a structured product backlog (epics → stories → tasks) linked to each spec.

## Tech Stack

- **Frontend**: Next.js 16 + React + Tailwind CSS
- **Backend**: Next.js API Routes
- **AI**: Anthropic SDK (Claude)
- **Auth**: Supabase Auth (email/password)
- **Database**: Supabase (spec history + backlog history per user)
- **Deploy**: Vercel

## Key Constraints

- **Authentication**: Supabase Auth (not public) — all users must sign up / sign in
- **Database**: Supabase — stores spec history and backlog history per user with Row Level Security (RLS)
- **All code written in English**: variable names, comments, functions, files
- **Spec generation**: Always produces the same 6-section structure (vision, users, features, flows, architecture, requirements)
- **Backlog generation**: Always produces epics → stories → tasks structure, linked to a spec by `spec_id`
- **i18n**: locale **routing is currently disabled** — routes are flat (no `/en`, `/es` prefix); `proxy.ts` redirects any legacy locale-prefixed URL back to the unprefixed route. Content language (`en`/`es`) is still resolved from the `lang_pref` cookie in the root `app/layout.tsx` (sets `<html lang>` + `I18nProvider`). `app/_locale/` holds the old locale-prefixed pages and is **dormant** (not served).
- **Rate limiting**: API routes are protected by `lib/rate-limiter.ts` (Supabase-backed, per authenticated user)

## Project Structure

```
app/                                  # Active routes are flat (i18n routing disabled)
  layout.tsx                          # Root layout: sets <html lang> + I18nProvider from lang_pref cookie
  page.tsx                            # Landing / home (public, server component)
  generator/page.tsx                  # Generator (server wrapper: resolves isAdmin → GeneratorClient)
  sign-in/[[...sign-in]]/page.tsx     # Email/password login
  sign-up/[[...sign-up]]/page.tsx     # Email/password registration
  _locale/                            # DORMANT — old locale-prefixed pages, not served (i18n routing off)
  admin/
    metrics/page.tsx                  # Observability dashboard (admin-only, server component)
  api/
    generate-spec/route.ts            # POST — verifies session, streams spec via Claude
    generate-backlog/route.ts         # POST — verifies session, streams backlog via Claude
    user-locale/route.ts              # POST — persists locale (cookie + Supabase metadata)

components/
  GeneratorClient.tsx                 # Generator UI (client); receives isAdmin from the server page
  SpecForm.tsx                        # Idea input form with example chips
  SpecOutput.tsx                      # Spec viewer + copy / export (MD, PDF)
  SpecHistoryPanel.tsx                # Spec history panel (loads from Supabase)
  SpecSkeleton.tsx                    # Loading skeleton for spec output
  BacklogOutput.tsx                   # Backlog viewer + export (GitHub/Notion/Jira/ClickUp)
  ThemeToggle.tsx                     # Dark / light mode toggle
  spec-editor/                        # Inline spec editing (in progress)
    FeaturesEditor.tsx
    FlowsEditor.tsx
    SpecSectionHeader.tsx
  backlog-editor/
    BacklogEditor.tsx                 # Inline backlog editing (in progress)
  i18n/
    I18nProvider.tsx                  # React context + useI18n hook
    LanguageSelector.tsx              # Locale switcher (cookie + API)

lib/
  anthropic.ts                        # Anthropic SDK client singleton
  models.ts                           # Selectable Claude model whitelist + resolveModel guard
  pricing.ts                          # Per-model token pricing + estimateCostUsd
  generation-metrics.ts               # recordGeneration — logs each generation to generation_events
  generation-metrics-db.ts            # computeGenerationMetrics + getGenerationMetrics (admin dashboard reads)
  admin.ts                            # isAdminEmail — ADMIN_EMAILS allowlist gate
  validate-spec.ts                    # validateSpecStructure — guards API input
  stream-error.ts                     # ERROR_MARKER + closeStreamWithError (streaming error signalling)
  rate-limiter.ts                     # Supabase-backed per-user rate limiter (check_rate_limit RPC)
  markdown-export.ts                  # Spec → Markdown string
  pdf-export.ts                       # Spec → PDF (browser, via window.print() + @media print — no external lib)
  spec-history-db.ts                  # Server actions: saveSpecDB, listSpecsDB,
                                      #   getSpecDB, renameSpecDB, updateSpecDB, deleteSpecDB
  spec-history.ts                     # Legacy localStorage history (superseded by DB)
  backlog-db.ts                       # Server actions: saveBacklogDB,
                                      #   getBacklogBySpecIdDB, updateBacklogDB, deleteBacklogDB
  backlog-types.ts                    # Backlog / BacklogEpic / BacklogStory / BacklogTask
                                      #   types + isValidBacklog guard
  backlog-export.ts                   # Backlog → GitHub / Notion / Jira / ClickUp format
  i18n/
    config.ts                         # Locale list, normalizeLocale, routing helpers
    messages.ts                       # EN/ES string dictionary
    server-locale.ts                  # Server-side locale resolution
  supabase/
    client.ts                         # Browser Supabase client
    server.ts                         # Server Supabase client (Route Handlers, Server Components)
    admin.ts                          # Service-role client (server-only, bypasses RLS)
    middleware.ts                     # Session refresh in middleware
    env.ts                            # Env var validation (throws on missing)

proxy.ts                              # Auth protection + i18n locale routing (runs as middleware)

__tests__/                            # Vitest unit / integration tests (148 tests, >80% coverage)
  api/
  components/
  lib/
e2e/                                  # Playwright smoke tests
test/helpers/i18n-wrapper.tsx         # renderWithI18n() shared helper
vitest.config.ts
vitest.setup.ts
playwright.config.ts
TESTING.md
```

## Development Guidelines

- Use the App Router (`app/` directory), not the Pages Router
- Active pages live directly under `app/` with flat (unprefixed) routes — i18n routing is disabled. Don't edit `app/_locale/` for changes that must ship; it's dormant. Content language comes from the `lang_pref` cookie, not the URL.
- Keep API routes thin — move business logic into `lib/`
- Use Tailwind utility classes for all styling; avoid custom CSS files
- Model is user-selectable from a server-validated whitelist in `lib/models.ts` (default `claude-sonnet-4-6`, `claude-opus-4-8` available); API routes call `resolveModel(body.model)` so a client can never request an off-list model
- The fixed system prompt is sent as a content block with `cache_control: { type: "ephemeral" }` (prompt caching) to cut token cost on repeated generations
- Stream Claude responses to the UI for better perceived performance
- Streaming routes must signal failures with `closeStreamWithError` from `lib/stream-error.ts` (in the stream's `catch`) so any error — not just Anthropic SDK errors — reliably reaches the client via `ERROR_MARKER`; the marker payload stays empty (clients show their own localized message, internals are logged server-side, never sent to the browser)
- Generation routes must log an observability event via `recordGeneration` (`lib/generation-metrics.ts`) on both success (with the final message `usage`) and error; it records metadata only (never the user's idea or generated content) and never throws
- Keep components small and focused; prefer composition over large monolithic components
- No external state management library — React `useState`/`useReducer` is sufficient
- Use Supabase server-side functions (`'use server'`) for all database operations
- All new API routes must call `checkRateLimit(supabase, user.id)` from `lib/rate-limiter.ts` (after verifying the session) before processing
- Every new feature must ship with a spec in `specs/` — create `specs/Feature<Name>.md` (style: Qué hace / Por qué / Criterios de aceptación / No incluye / Decisiones clave), or update the existing spec if the feature already has one. Changing the behavior of something that already has a spec means updating that spec too. Keep `specs/project-spec.md` current as the overall picture. `specs/` is living documentation, not a frozen seed.

## Environment Variables

```
ANTHROPIC_API_KEY=                     # Required — Anthropic API key
NEXT_PUBLIC_SUPABASE_URL=              # Required — Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=         # Required — Supabase anon public key
SUPABASE_SERVICE_ROLE_KEY=             # Required for /admin/metrics — reads generation_events (server-only, bypasses RLS)
ADMIN_EMAILS=                          # Comma-separated email allowlist for /admin/metrics
```

Set in `.env.local` for local development and in Vercel project settings for production.

`SUPABASE_SERVICE_ROLE_KEY` is **server-only** — never expose it to the client (it grants full database access). `ADMIN_EMAILS` gates access to the metrics dashboard.

## Supabase Setup

### Table: `spec_history`

```sql
create table spec_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null,
  spec_json jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table spec_history enable row level security;

create policy "Users can view their own specs"   on spec_history for select using (auth.uid() = user_id);
create policy "Users can insert their own specs" on spec_history for insert with check (auth.uid() = user_id);
create policy "Users can update their own specs" on spec_history for update using (auth.uid() = user_id);
create policy "Users can delete their own specs" on spec_history for delete using (auth.uid() = user_id);
```

### Table: `backlog_history`

```sql
create table backlog_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  spec_id uuid references spec_history(id) on delete set null,
  backlog_json jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table backlog_history enable row level security;

create policy "Users can view their own backlogs"   on backlog_history for select using (auth.uid() = user_id);
create policy "Users can insert their own backlogs" on backlog_history for insert with check (auth.uid() = user_id);
create policy "Users can update their own backlogs" on backlog_history for update using (auth.uid() = user_id);
create policy "Users can delete their own backlogs" on backlog_history for delete using (auth.uid() = user_id);
```

### Table + function: `rate_limits` / `check_rate_limit`

Backs the persistent, per-user rate limiter in `lib/rate-limiter.ts`. The table
has no RLS policies — it is only ever touched by the `check_rate_limit`
SECURITY DEFINER function, which counts atomically (`select ... for update`) so
the limit is consistent across serverless instances.

```sql
create table rate_limits (
  key text primary key,
  count int not null default 0,
  reset_at timestamptz not null
);

alter table rate_limits enable row level security;
-- No policies on purpose: access is exclusively through check_rate_limit() below.

create or replace function check_rate_limit(
  p_key text,
  p_max int,
  p_window_seconds int
)
returns table(allowed boolean, retry_after int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now   timestamptz := now();
  v_count int;
  v_reset timestamptz;
begin
  select rl.count, rl.reset_at into v_count, v_reset
  from rate_limits rl
  where rl.key = p_key
  for update;

  -- New key or expired window → start a fresh window.
  if not found or v_now >= v_reset then
    insert into rate_limits (key, count, reset_at)
    values (p_key, 1, v_now + make_interval(secs => p_window_seconds))
    on conflict (key) do update
      set count = 1, reset_at = v_now + make_interval(secs => p_window_seconds);
    return query select true, 0;
    return;
  end if;

  -- Within the window but over the limit → block.
  if v_count >= p_max then
    return query select false, ceil(extract(epoch from (v_reset - v_now)))::int;
    return;
  end if;

  -- Within the window and under the limit → count this request.
  update rate_limits set count = count + 1 where key = p_key;
  return query select true, 0;
end;
$$;
```

### Table: `generation_events`

Observability for spec/backlog generations (volume, cost, error rate, latency,
cache hit rate, model adoption). Written server-side by `recordGeneration` in
`lib/generation-metrics.ts` after each generation. **Metadata only — never the
user's idea or the generated content.** Clients only insert; analytics is read
with the service role / Supabase dashboard, so there is no `select` policy.

```sql
create table generation_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('spec', 'backlog')),
  model text not null,
  locale text not null,
  status text not null check (status in ('success', 'error')),
  error_kind text,
  latency_ms integer not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  cache_read_tokens integer not null default 0,
  cache_write_tokens integer not null default 0,
  estimated_cost_usd numeric(10, 6) not null default 0,
  created_at timestamp with time zone default now()
);

alter table generation_events enable row level security;

create policy "Users can insert their own generation events"
  on generation_events for insert with check (auth.uid() = user_id);
-- No select policy on purpose: analytics is read via the service role / dashboard.
```

## Commands

```bash
npm run dev           # Start development server
npm run build         # Production build
npm run lint          # Run ESLint
npm test              # Run unit tests (Vitest, 148 tests)
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report (target: >80% all metrics)
npx playwright test   # E2E smoke tests (requires dev server)
```

## Versioning

Every commit+push must include a version bump in `package.json` using **Semantic Versioning**:

| Change type | Bump | Example |
|---|---|---|
| Docs, tests, chores, minor fixes | **patch** `x.x.X` | 1.2.0 → 1.2.1 |
| New feature, functional improvement | **minor** `x.X.0` | 1.2.1 → 1.3.0 |
| Breaking change, major redesign | **major** `X.0.0` | 1.3.0 → 2.0.0 |

Flow: make the main commit → edit `"version"` in `package.json` → add a second commit `chore: bump version to X.X.X` → push both together.

## CI / Deploy

- **CI**: `.github/workflows/ci.yml` runs on every PR to `develop` and `main` — `npm run lint`, `npm test`, `npm run build` (build uses placeholder env vars; it only needs them to compile). The job is named `verify`.
- **Branch / environment strategy**: `feature/*` → PR → `develop` (Vercel Preview) → PR `develop` → `main` (Vercel Production). Vercel's Production Branch is `main`; every merge to `main` auto-deploys to prod.
- **Branch protection** on `main` should require the `verify` check so a failing build/test never reaches production. See README → Deploy.
- `eslint.config.mjs` ignores generated/vendored dirs (`.next`, `coverage`, `design_handoff_atelier_redesign`) so `npm run lint` stays meaningful in CI.

## Auth Flow

1. Unauthenticated users → redirected to `/sign-in` by `proxy.ts`
2. `/sign-in` and `/sign-up` are public routes (so is `/`)
3. Authenticated users → redirected to `/generator` from `/`
4. All other routes require active session (`proxy.ts` + protected pages)
5. API endpoints verify `user` from Supabase session before processing
6. Logout → clears session, redirects to `/sign-in`

## Spec History

- Stored per-user in Supabase `spec_history` table with RLS
- Functions in `lib/spec-history-db.ts`: `saveSpecDB`, `listSpecsDB`, `getSpecDB`, `renameSpecDB`, `updateSpecDB`, `deleteSpecDB`
- Panel loads async in `SpecHistoryPanel` via `listSpecsDB()`
- New specs saved immediately after Claude generation via `saveSpecDB()`
- Specs can be renamed inline via `renameSpecDB()` and edited via `updateSpecDB()`

## Backlog History

- Stored per-user in Supabase `backlog_history` table with RLS, linked to a spec via `spec_id`
- Functions in `lib/backlog-db.ts`: `saveBacklogDB`, `getBacklogBySpecIdDB`, `updateBacklogDB`, `deleteBacklogDB`
- Backlog is generated from a spec via `/api/generate-backlog` and streamed to `BacklogOutput`
- Exportable to GitHub Issues, Notion, Jira, ClickUp formats via `lib/backlog-export.ts`

## Observability

- Every spec/backlog generation is logged to the `generation_events` table via `recordGeneration` (`lib/generation-metrics.ts`) — metadata only, never user content
- `/admin/metrics` renders the dashboard (volume, cost, error rate, latency, cache hit rate, model adoption), aggregated over the last 30 days. It's localized (resolves locale from the `lang_pref` cookie server-side, strings under `messages.metrics`) and theme-aware (includes `ThemeToggle` + `LanguageSelector`)
- Access is gated by `isAdminEmail` (`lib/admin.ts`, `ADMIN_EMAILS` allowlist); non-admins are redirected to `/generator`
- `/generator` is a server component that resolves `isAdmin` server-side and passes it to `GeneratorClient`, which shows a "Metrics" nav link only for admins (so `ADMIN_EMAILS` never reaches the client)
- The page reads `generation_events` with the service-role client (`lib/supabase/admin.ts`) since the table has no client-facing select policy; aggregation lives in `computeGenerationMetrics` (`lib/generation-metrics-db.ts`)

## Testing

- **Runner**: Vitest 4.x + happy-dom (jsdom@27 breaks on Node 20 due to ESM/CJS conflict with `@csstools/css-calc`)
- **`"type": "module"`** in `package.json` is required for Vitest 4.x config loading
- **Supabase mock**: always mock `@/lib/supabase/server` (not `@supabase/ssr`) to avoid importing `next/headers`
- **Coverage**: 148 tests, 94% statements, 87% branches, 97% functions, 95% lines
- See `TESTING.md` for full mock patterns and test organization

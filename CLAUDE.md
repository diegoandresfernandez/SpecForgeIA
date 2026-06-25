# AI Spec Forge

## Vision

AI Spec Forge converts any product idea into a complete technical specification in minutes, so entrepreneurs can start development without spending weeks on documentation.

## Tech Stack

- **Frontend**: Next.js 16 + React + Tailwind CSS
- **Backend**: Next.js API Routes
- **AI**: Anthropic SDK (Claude)
- **Auth**: Supabase Auth (email/password)
- **Database**: Supabase (spec history per user)
- **Deploy**: Vercel

## Key Constraints

- **Authentication**: Supabase Auth (not public) — all users must sign up / sign in
- **Database**: Supabase — stores spec history per user with Row Level Security (RLS)
- **All code written in English**: variable names, comments, functions, files
- **Spec generation**: Always produces the same 6-section structure (vision, users, features, flows, architecture, requirements)

## Project Structure

Standard Next.js App Router layout:

```
app/
  page.tsx                    # Landing page (public, redirects based on session)
  layout.tsx                  # Root layout (no auth provider)
  sign-in/[[...sign-in]]/     # Email/password login
  sign-up/[[...sign-up]]/     # Email/password registration
  generator/
    page.tsx                  # Spec generation interface (private)
  api/
    generate-spec/
      route.ts                # POST endpoint — verifies session, calls Claude
components/                   # Reusable React components
  SpecForm.tsx
  SpecOutput.tsx
  SpecHistoryPanel.tsx        # Async loading from Supabase DB
lib/
  anthropic.ts                # Anthropic SDK client
  spec-history-db.ts          # Server actions for CRUD on Supabase
  supabase/
    client.ts                 # Browser client
    server.ts                 # Server client (Route Handlers, Server Components)
    middleware.ts             # Session update in middleware
    env.ts                    # Environment validation
```

## Development Guidelines

- Use the App Router (`app/` directory), not the Pages Router
- Keep API routes thin — move business logic into `lib/`
- Use Tailwind utility classes for all styling; avoid custom CSS files
- Use the latest Claude model (`claude-sonnet-4-6` or `claude-opus-4-6`) for spec generation
- Stream Claude responses to the UI when possible for better perceived performance
- Keep components small and focused; prefer composition over large monolithic components
- No external state management library — React `useState`/`useReducer` is sufficient
- Use Supabase server-side functions (`'use server'`) for database operations

## Environment Variables

```
ANTHROPIC_API_KEY=                     # Required — Anthropic API key
NEXT_PUBLIC_SUPABASE_URL=              # Required — Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=         # Required — Supabase anon public key
```

Set in `.env.local` for local development and in Vercel project settings for production.

## Supabase Setup

### Required table: `spec_history`

```sql
create table spec_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null,
  spec_json jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Row Level Security (RLS)
alter table spec_history enable row level security;

create policy "Users can view their own specs"
  on spec_history for select
  using (auth.uid() = user_id);

create policy "Users can insert their own specs"
  on spec_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own specs"
  on spec_history for delete
  using (auth.uid() = user_id);

create policy "Users can update their own specs"
  on spec_history for update
  using (auth.uid() = user_id);
```

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run lint     # Run ESLint
```

## Auth Flow

1. Unauthenticated users → redirected to `/sign-in` by middleware
2. `/sign-in` and `/sign-up` are public routes
3. Authenticated users → redirected to `/generator` from `/`
4. All other routes require active session (middleware + protected pages)
5. API endpoints verify `user` from Supabase session before processing
6. Logout → clears session, redirects to `/sign-in`

## Historial de specs

- Stored per-user in Supabase `spec_history` table
- RLS ensures users only see/edit/delete their own specs
- Loaded async in `SpecHistoryPanel` component via `listSpecsDB()`
- New specs saved immediately after Claude generation via `saveSpecDB()`
- Deleted specs removed from DB and UI via `deleteSpecDB()`

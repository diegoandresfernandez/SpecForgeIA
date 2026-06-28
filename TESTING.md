# Testing

## Running tests

```bash
npm test                 # Run all unit + component + API tests once
npm run test:watch       # Watch mode during development
npm run test:coverage    # Run with coverage report
npx playwright test      # E2E smoke tests (requires dev server on :3000)
```

## Stack

| Layer | Tool |
|-------|------|
| Unit / component / API | Vitest + jsdom |
| Component rendering | @testing-library/react |
| User interactions | @testing-library/user-event |
| DOM assertions | @testing-library/jest-dom |
| E2E | Playwright (Chromium) |

## Coverage target

80 % lines / branches / functions on `lib/` and `components/`.

## Structure

```
__tests__/
  lib/
    validate-spec.test.ts       # Pure — validateSpecStructure
    backlog-types.test.ts       # Pure — isValidBacklog
    backlog-export.test.ts      # Pure — formatForGitHub/Notion/ClickUp/Jira
    rate-limiter.test.ts        # checkRateLimit + getClientIp (in-memory store)
    supabase/env.test.ts        # getSupabaseEnv (env var validation)
    i18n/config.test.ts         # normalizeLocale + isValidLocale
    spec-history-db.test.ts     # saveSpecDB / listSpecsDB / deleteSpecDB / renameSpecDB
    backlog-db.test.ts          # saveBacklogDB / getBacklogBySpecIdDB / deleteBacklogDB
  components/
    SpecForm.test.tsx           # Form render, validation, fetch, loading, error states
    SpecHistoryPanel.test.tsx   # List render, select, delete, empty + error states
  api/
    generate-spec.test.ts       # POST /api/generate-spec (401/400/429/200)
    generate-backlog.test.ts    # POST /api/generate-backlog (401/400/429/200)
e2e/
  smoke.test.ts                 # Redirect unauthenticated + sign-in page renders
test/
  helpers/
    i18n-wrapper.tsx            # renderWithI18n() helper used by component tests
```

## Mocking strategy

- **Supabase** (`@/lib/supabase/server`): mocked at the module level in DB and API tests. The Supabase query builder is simulated with a chainable object where terminal calls (`single`, `maybeSingle`) return promises and the object itself is a thenable for awaited chain endings.
- **Anthropic SDK** (`@/lib/anthropic`): `anthropic.messages.stream` is replaced with an async generator that yields one `content_block_delta` event.
- **Rate limiter** (`@/lib/rate-limiter`): mocked in API route tests to return `{ allowed: true }` by default, overridden per test for the 429 case.
- **Server actions** (`@/lib/spec-history-db`, `@/lib/backlog-db`): mocked with `vi.mock()` in component tests that import them.
- **`next/headers`**: never imported directly — avoided by mocking `@/lib/supabase/server` at the boundary.

## Notes

- The rate limiter keeps an in-memory `Map` singleton. Unit tests use a unique IP per test case to avoid cross-test interference.
- `"use server"` directives are treated as string literals by Vitest and cause no issues.
- Component tests use `renderWithI18n()` which wraps the component in `I18nProvider` with the English locale.

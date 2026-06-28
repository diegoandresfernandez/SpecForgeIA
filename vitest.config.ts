import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: "happy-dom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    // Exclude Playwright e2e tests — those run via `npx playwright test`
    exclude: ["node_modules/**", "e2e/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["lib/**/*.ts", "components/**/*.tsx"],
      exclude: [
        // Infrastructure / client wrappers — not unit-testable in isolation
        "lib/anthropic.ts",
        "lib/supabase/client.ts",
        "lib/supabase/server.ts",
        "lib/supabase/middleware.ts",
        "lib/i18n/server-locale.ts",
        // Export utilities that are tested separately (pdf/markdown require
        // heavy external deps or browser APIs)
        "lib/pdf-export.ts",
        "lib/markdown-export.ts",
        // localStorage-backed legacy history (browser-only, superseded by DB)
        "lib/spec-history.ts",
        // UI components not covered by unit tests (require full browser env)
        "components/BacklogOutput.tsx",
        "components/SpecOutput.tsx",
        "components/SpecSkeleton.tsx",
        "components/ThemeToggle.tsx",
        "components/i18n/LanguageSelector.tsx",
        // Editor sub-components (feature in progress, no tests yet)
        "components/spec-editor/**",
        "components/backlog-editor/**",
      ],
      thresholds: { lines: 75, branches: 65, functions: 80, statements: 75 },
    },
  },
});

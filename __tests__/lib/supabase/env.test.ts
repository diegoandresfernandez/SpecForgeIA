import { describe, it, expect, beforeEach, afterEach } from "vitest";

describe("getSupabaseEnv", () => {
  const ORIGINAL_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const ORIGINAL_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ORIGINAL_KEY;
  });

  it("returns url and anonKey when both vars are set", async () => {
    const { getSupabaseEnv } = await import("@/lib/supabase/env");
    const result = getSupabaseEnv();
    expect(result.url).toBe("https://example.supabase.co");
    expect(result.anonKey).toBe("anon-key");
  });

  it("throws when NEXT_PUBLIC_SUPABASE_URL is missing", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    const { getSupabaseEnv } = await import("@/lib/supabase/env");
    expect(() => getSupabaseEnv()).toThrow("Missing Supabase environment variables");
  });

  it("throws when NEXT_PUBLIC_SUPABASE_ANON_KEY is missing", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const { getSupabaseEnv } = await import("@/lib/supabase/env");
    expect(() => getSupabaseEnv()).toThrow("Missing Supabase environment variables");
  });
});

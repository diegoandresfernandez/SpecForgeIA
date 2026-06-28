import { describe, it, expect, vi } from "vitest";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import type { SupabaseClient } from "@supabase/supabase-js";

// Minimal Supabase stub: only `.rpc` is exercised by the rate limiter.
function makeSupabase(rpc: ReturnType<typeof vi.fn>): SupabaseClient {
  return { rpc } as unknown as SupabaseClient;
}

describe("checkRateLimit", () => {
  it("calls the check_rate_limit RPC with the key, max, and window", async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: [{ allowed: true, retry_after: 0 }],
      error: null,
    });
    await checkRateLimit(makeSupabase(rpc), "user-1");
    expect(rpc).toHaveBeenCalledWith("check_rate_limit", {
      p_key: "user-1",
      p_max: 5,
      p_window_seconds: 60,
    });
  });

  it("allows when the RPC reports allowed (row returned as array)", async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: [{ allowed: true, retry_after: 0 }],
      error: null,
    });
    const { allowed } = await checkRateLimit(makeSupabase(rpc), "user-1");
    expect(allowed).toBe(true);
  });

  it("blocks with retryAfter when the RPC reports the limit is exceeded", async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: [{ allowed: false, retry_after: 42 }],
      error: null,
    });
    const { allowed, retryAfter } = await checkRateLimit(
      makeSupabase(rpc),
      "user-1",
    );
    expect(allowed).toBe(false);
    expect(retryAfter).toBe(42);
  });

  it("handles a non-array (single object) RPC response", async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: { allowed: false, retry_after: 10 },
      error: null,
    });
    const { allowed, retryAfter } = await checkRateLimit(
      makeSupabase(rpc),
      "user-1",
    );
    expect(allowed).toBe(false);
    expect(retryAfter).toBe(10);
  });

  it("fails open when the RPC returns an error", async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: null,
      error: { message: "connection refused" },
    });
    const { allowed, retryAfter } = await checkRateLimit(
      makeSupabase(rpc),
      "user-1",
    );
    expect(allowed).toBe(true);
    expect(retryAfter).toBe(0);
  });
});

describe("getClientIp", () => {
  it("returns the first IP from x-forwarded-for", () => {
    const req = new Request("http://localhost", {
      headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
    });
    expect(getClientIp(req)).toBe("1.2.3.4");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", () => {
    const req = new Request("http://localhost", {
      headers: { "x-real-ip": "9.9.9.9" },
    });
    expect(getClientIp(req)).toBe("9.9.9.9");
  });

  it("returns 'unknown' when no IP headers are present", () => {
    const req = new Request("http://localhost");
    expect(getClientIp(req)).toBe("unknown");
  });
});

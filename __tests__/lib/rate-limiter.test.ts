import { describe, it, expect } from "vitest";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";

// Each test uses a unique IP so the module-level store does not bleed between tests.
let counter = 0;
function uniqueIp() {
  return `10.0.0.${++counter}`;
}

describe("checkRateLimit", () => {
  it("allows the first request", () => {
    const { allowed } = checkRateLimit(uniqueIp());
    expect(allowed).toBe(true);
  });

  it("allows requests below the limit", () => {
    const ip = uniqueIp();
    for (let i = 0; i < 4; i++) checkRateLimit(ip);
    const { allowed } = checkRateLimit(ip);
    expect(allowed).toBe(true);
  });

  it("blocks the request that exceeds the limit (6th request when limit is 5)", () => {
    const ip = uniqueIp();
    for (let i = 0; i < 5; i++) checkRateLimit(ip);
    const { allowed } = checkRateLimit(ip);
    expect(allowed).toBe(false);
  });

  it("returns retryAfter > 0 when blocked", () => {
    const ip = uniqueIp();
    for (let i = 0; i < 5; i++) checkRateLimit(ip);
    const { retryAfter } = checkRateLimit(ip);
    expect(retryAfter).toBeGreaterThan(0);
  });

  it("does not affect a different IP", () => {
    const ipA = uniqueIp();
    const ipB = uniqueIp();
    for (let i = 0; i < 5; i++) checkRateLimit(ipA);
    // ipB is untouched
    const { allowed } = checkRateLimit(ipB);
    expect(allowed).toBe(true);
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

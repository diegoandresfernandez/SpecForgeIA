import { describe, it, expect, afterEach, vi } from "vitest";
import { isAdminEmail, getAdminEmails } from "@/lib/admin";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("admin allowlist", () => {
  it("returns false when ADMIN_EMAILS is unset", () => {
    vi.stubEnv("ADMIN_EMAILS", "");
    expect(isAdminEmail("anyone@example.com")).toBe(false);
    expect(getAdminEmails()).toEqual([]);
  });

  it("matches an allowlisted email case-insensitively", () => {
    vi.stubEnv("ADMIN_EMAILS", "boss@example.com, Dev@Example.com");
    expect(isAdminEmail("boss@example.com")).toBe(true);
    expect(isAdminEmail("DEV@example.com")).toBe(true);
  });

  it("rejects an email not in the allowlist", () => {
    vi.stubEnv("ADMIN_EMAILS", "boss@example.com");
    expect(isAdminEmail("intruder@example.com")).toBe(false);
  });

  it("rejects null/undefined/empty", () => {
    vi.stubEnv("ADMIN_EMAILS", "boss@example.com");
    expect(isAdminEmail(null)).toBe(false);
    expect(isAdminEmail(undefined)).toBe(false);
    expect(isAdminEmail("")).toBe(false);
  });

  it("trims and ignores blank entries", () => {
    vi.stubEnv("ADMIN_EMAILS", " a@x.com ,, b@x.com ");
    expect(getAdminEmails()).toEqual(["a@x.com", "b@x.com"]);
  });
});

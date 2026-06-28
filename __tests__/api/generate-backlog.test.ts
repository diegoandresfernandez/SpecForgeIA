import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/anthropic", () => ({
  anthropic: {
    messages: {
      stream: vi.fn().mockReturnValue({
        async *[Symbol.asyncIterator]() {
          yield {
            type: "content_block_delta",
            delta: { type: "text_delta", text: '{"epics":[]}' },
          };
        },
        finalMessage: async () => ({
          usage: {
            input_tokens: 10,
            output_tokens: 20,
            cache_read_input_tokens: 0,
            cache_creation_input_tokens: 0,
          },
        }),
      }),
    },
  },
}));

vi.mock("@/lib/rate-limiter", () => ({
  checkRateLimit: vi.fn().mockReturnValue({ allowed: true, retryAfter: 0 }),
  getClientIp: vi.fn().mockReturnValue("127.0.0.1"),
}));

vi.mock("@/lib/generation-metrics", () => ({
  recordGeneration: vi.fn().mockResolvedValue(undefined),
}));

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limiter";
import { POST } from "@/app/api/generate-backlog/route";

const MOCK_USER = { id: "user-abc" };

const VALID_SPEC = {
  vision: "A platform for X.",
  users: "Entrepreneurs.",
  features: ["El usuario puede a", "El sistema permite b", "El usuario puede c", "El sistema permite d", "El usuario puede e"],
  flows: [
    { name: "Flow A", steps: ["S1"], error_path: "E1" },
    { name: "Flow B", steps: ["S1"], error_path: "E2" },
    { name: "Flow C", steps: ["S1"], error_path: "E3" },
  ],
  architecture: "Next.js with Supabase.",
  requirements: "Fast and secure.",
};

function makeMockSupabase(user: unknown) {
  return {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user } }) },
  };
}

function makeRequest(body: unknown) {
  return new NextRequest("http://localhost/api/generate-backlog", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  (checkRateLimit as ReturnType<typeof vi.fn>).mockReturnValue({
    allowed: true,
    retryAfter: 0,
  });
});

describe("POST /api/generate-backlog", () => {
  it("returns 401 when user is not authenticated", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(null),
    );
    const res = await POST(makeRequest({ spec: VALID_SPEC }));
    expect(res.status).toBe(401);
  });

  it("returns 429 when rate limit is exceeded", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    (checkRateLimit as ReturnType<typeof vi.fn>).mockReturnValueOnce({
      allowed: false,
      retryAfter: 60,
    });
    const res = await POST(makeRequest({ spec: VALID_SPEC }));
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("60");
  });

  it("returns 400 when body is invalid JSON", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const req = new NextRequest("http://localhost/api/generate-backlog", {
      method: "POST",
      body: "not-json",
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 when spec structure is invalid", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const res = await POST(makeRequest({ spec: { invalid: true } }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when spec is missing", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const res = await POST(makeRequest({}));
    expect(res.status).toBe(400);
  });

  it("returns 200 with streaming body for a valid request", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const res = await POST(makeRequest({ spec: VALID_SPEC }));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/plain");
  });
});

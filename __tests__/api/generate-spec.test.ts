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
            delta: { type: "text_delta", text: '{"vision":"v"}' },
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
import { anthropic } from "@/lib/anthropic";
import { POST } from "@/app/api/generate-spec/route";

const MOCK_USER = { id: "user-abc" };

function makeMockSupabase(user: unknown) {
  return {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user } }) },
  };
}

// The route passes `system` as an array of content blocks (for cache_control).
// This pulls out the prompt text of the first block from the latest stream call.
function systemText(): string {
  const streamMock = anthropic.messages.stream as ReturnType<typeof vi.fn>;
  const { system } = streamMock.mock.calls[0][0];
  return Array.isArray(system) ? system[0].text : system;
}

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost/api/generate-spec", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...headers },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  (checkRateLimit as ReturnType<typeof vi.fn>).mockReturnValue({
    allowed: true,
    retryAfter: 0,
  });
});

describe("POST /api/generate-spec", () => {
  it("returns 401 when user is not authenticated", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(null),
    );
    const res = await POST(makeRequest({ description: "My app" }));
    expect(res.status).toBe(401);
  });

  it("returns 429 when rate limit is exceeded", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    (checkRateLimit as ReturnType<typeof vi.fn>).mockReturnValueOnce({
      allowed: false,
      retryAfter: 30,
    });
    const res = await POST(makeRequest({ description: "My app" }));
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("30");
  });

  it("returns 400 when description is missing", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const res = await POST(makeRequest({}));
    expect(res.status).toBe(400);
  });

  it("returns 400 when description is empty string", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const res = await POST(makeRequest({ description: "" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when description exceeds 2000 characters", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const res = await POST(makeRequest({ description: "a".repeat(2001) }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when body is invalid JSON", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const req = new NextRequest("http://localhost/api/generate-spec", {
      method: "POST",
      body: "not-json",
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 200 with streaming body for a valid request", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const res = await POST(makeRequest({ description: "Build a todo app" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/plain");
  });

  it("instructs Claude to write the spec in English by default", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    await POST(makeRequest({ description: "Build a todo app" }));
    const text = systemText();
    expect(text).toContain("Write all output");
    expect(text).toContain("in English");
    expect(text).toContain("'The user can' or 'The system allows'");
  });

  it("instructs Claude to write the spec in Spanish when lang_pref=es", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const req = makeRequest({ description: "Build a todo app" });
    req.cookies.set("lang_pref", "es");
    await POST(req);
    const text = systemText();
    expect(text).toContain("in Spanish");
    expect(text).toContain("'El usuario puede' or 'El sistema permite'");
  });

  it("marks the system prompt with cache_control for prompt caching", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    await POST(makeRequest({ description: "Build a todo app" }));
    const streamMock = anthropic.messages.stream as ReturnType<typeof vi.fn>;
    const { system } = streamMock.mock.calls[0][0];
    expect(Array.isArray(system)).toBe(true);
    expect(system[0].cache_control).toEqual({ type: "ephemeral" });
  });

  it("uses the default model when none is provided", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    await POST(makeRequest({ description: "Build a todo app" }));
    const streamMock = anthropic.messages.stream as ReturnType<typeof vi.fn>;
    expect(streamMock.mock.calls[0][0].model).toBe("claude-sonnet-4-6");
  });

  it("uses a whitelisted model when requested", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    await POST(
      makeRequest({ description: "Build a todo app", model: "claude-opus-4-8" }),
    );
    const streamMock = anthropic.messages.stream as ReturnType<typeof vi.fn>;
    expect(streamMock.mock.calls[0][0].model).toBe("claude-opus-4-8");
  });

  it("falls back to the default model when an unknown model is requested", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    await POST(
      makeRequest({ description: "Build a todo app", model: "gpt-4o" }),
    );
    const streamMock = anthropic.messages.stream as ReturnType<typeof vi.fn>;
    expect(streamMock.mock.calls[0][0].model).toBe("claude-sonnet-4-6");
  });

  it("notifies the client via the error marker when the stream throws mid-generation", async () => {
    (createSupabaseServerClient as ReturnType<typeof vi.fn>).mockResolvedValue(
      makeMockSupabase(MOCK_USER),
    );
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    (anthropic.messages.stream as ReturnType<typeof vi.fn>).mockReturnValueOnce({
      async *[Symbol.asyncIterator]() {
        yield {
          type: "content_block_delta",
          delta: { type: "text_delta", text: '{"vision":"par' },
        };
        throw new Error("unexpected internal failure");
      },
    });

    const res = await POST(makeRequest({ description: "Build a todo app" }));
    const text = await res.text();

    // Client is reliably told it failed, even for a non-Anthropic error...
    expect(text).toContain("__ERROR__:");
    // ...and the internal error detail is never leaked to the browser.
    expect(text).not.toContain("unexpected internal failure");
    errSpy.mockRestore();
  });
});

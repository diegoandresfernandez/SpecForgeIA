import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { recordGeneration } from "@/lib/generation-metrics";
import type { SupabaseClient } from "@supabase/supabase-js";

function makeSupabase(insert: ReturnType<typeof vi.fn>): {
  supabase: SupabaseClient;
  from: ReturnType<typeof vi.fn>;
} {
  const from = vi.fn().mockReturnValue({ insert });
  return { supabase: { from } as unknown as SupabaseClient, from };
}

describe("recordGeneration", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("inserts a generation_events row with mapped fields and computed cost", async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const { supabase, from } = makeSupabase(insert);

    await recordGeneration(supabase, {
      kind: "spec",
      userId: "user-1",
      model: "claude-sonnet-4-6",
      locale: "en",
      status: "success",
      latencyMs: 1234,
      usage: {
        input_tokens: 1_000_000,
        output_tokens: 1_000_000,
        cache_read_input_tokens: 0,
        cache_creation_input_tokens: 0,
      },
    });

    expect(from).toHaveBeenCalledWith("generation_events");
    const row = insert.mock.calls[0][0];
    expect(row).toMatchObject({
      user_id: "user-1",
      kind: "spec",
      model: "claude-sonnet-4-6",
      locale: "en",
      status: "success",
      error_kind: null,
      latency_ms: 1234,
      input_tokens: 1_000_000,
      output_tokens: 1_000_000,
      cache_read_tokens: 0,
      cache_write_tokens: 0,
    });
    expect(row.estimated_cost_usd).toBeCloseTo(18, 6);
  });

  it("defaults token counts to 0 and cost to 0 when usage is absent (error path)", async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const { supabase } = makeSupabase(insert);

    await recordGeneration(supabase, {
      kind: "backlog",
      userId: "user-1",
      model: "claude-opus-4-8",
      locale: "es",
      status: "error",
      latencyMs: 50,
      errorKind: "APIError",
    });

    const row = insert.mock.calls[0][0];
    expect(row).toMatchObject({
      status: "error",
      error_kind: "APIError",
      input_tokens: 0,
      output_tokens: 0,
      cache_read_tokens: 0,
      cache_write_tokens: 0,
      estimated_cost_usd: 0,
    });
  });

  it("never throws when the insert rejects (logging must not break generation)", async () => {
    const insert = vi.fn().mockRejectedValue(new Error("db down"));
    const { supabase } = makeSupabase(insert);

    await expect(
      recordGeneration(supabase, {
        kind: "spec",
        userId: "user-1",
        model: "claude-sonnet-4-6",
        locale: "en",
        status: "success",
        latencyMs: 10,
      }),
    ).resolves.toBeUndefined();
  });

  it("does not throw when the insert returns an error object", async () => {
    const insert = vi.fn().mockResolvedValue({ error: { message: "rls" } });
    const { supabase } = makeSupabase(insert);

    await expect(
      recordGeneration(supabase, {
        kind: "spec",
        userId: "user-1",
        model: "claude-sonnet-4-6",
        locale: "en",
        status: "success",
        latencyMs: 10,
      }),
    ).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });
});

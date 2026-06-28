import { describe, it, expect } from "vitest";
import {
  computeGenerationMetrics,
  type GenerationRow,
} from "@/lib/generation-metrics-db";

const rows: GenerationRow[] = [
  { kind: "spec", model: "claude-sonnet-4-6", status: "success", latency_ms: 1000, cache_read_tokens: 500, estimated_cost_usd: 0.01, created_at: "2026-06-01T10:00:00Z" },
  { kind: "spec", model: "claude-sonnet-4-6", status: "success", latency_ms: 3000, cache_read_tokens: 0, estimated_cost_usd: 0.02, created_at: "2026-06-01T12:00:00Z" },
  { kind: "backlog", model: "claude-opus-4-8", status: "error", latency_ms: 200, cache_read_tokens: 0, estimated_cost_usd: 0, created_at: "2026-06-02T09:00:00Z" },
  { kind: "backlog", model: "claude-opus-4-8", status: "success", latency_ms: 2000, cache_read_tokens: 800, estimated_cost_usd: 0.05, created_at: "2026-06-02T15:00:00Z" },
];

describe("computeGenerationMetrics", () => {
  it("computes totals, success, and error rate", () => {
    const m = computeGenerationMetrics(rows, 30);
    expect(m.total).toBe(4);
    expect(m.success).toBe(3);
    expect(m.errors).toBe(1);
    expect(m.errorRate).toBeCloseTo(0.25, 6);
    expect(m.rangeDays).toBe(30);
  });

  it("sums cost and averages latency over all rows", () => {
    const m = computeGenerationMetrics(rows, 30);
    expect(m.totalCostUsd).toBeCloseTo(0.08, 6);
    expect(m.avgLatencyMs).toBe(1550); // (1000+3000+200+2000)/4
  });

  it("computes cache hit rate over successful generations", () => {
    const m = computeGenerationMetrics(rows, 30);
    // 2 of 3 successful gens had cache_read_tokens > 0
    expect(m.cacheHitRate).toBeCloseTo(2 / 3, 6);
  });

  it("groups by model with counts and cost, sorted by count", () => {
    const m = computeGenerationMetrics(rows, 30);
    expect(m.byModel).toEqual([
      { model: "claude-sonnet-4-6", count: 2, costUsd: 0.03 },
      { model: "claude-opus-4-8", count: 2, costUsd: 0.05 },
    ]);
  });

  it("groups by kind", () => {
    const m = computeGenerationMetrics(rows, 30);
    expect(m.byKind).toEqual(
      expect.arrayContaining([
        { kind: "spec", count: 2 },
        { kind: "backlog", count: 2 },
      ]),
    );
  });

  it("groups by day, ascending", () => {
    const m = computeGenerationMetrics(rows, 30);
    expect(m.daily).toEqual([
      { date: "2026-06-01", count: 2, costUsd: 0.03 },
      { date: "2026-06-02", count: 2, costUsd: 0.05 },
    ]);
  });

  it("handles an empty dataset without dividing by zero", () => {
    const m = computeGenerationMetrics([], 7);
    expect(m).toMatchObject({
      total: 0,
      success: 0,
      errors: 0,
      errorRate: 0,
      totalCostUsd: 0,
      avgLatencyMs: 0,
      cacheHitRate: 0,
      byModel: [],
      byKind: [],
      daily: [],
    });
  });
});

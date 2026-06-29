import { describe, it, expect } from "vitest";
import { estimateCostUsd } from "@/lib/pricing";

describe("estimateCostUsd", () => {
  it("prices Sonnet input + output tokens", () => {
    // 1M input @ $3 + 1M output @ $15 = $18
    const cost = estimateCostUsd("claude-sonnet-4-6", {
      inputTokens: 1_000_000,
      outputTokens: 1_000_000,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    });
    expect(cost).toBeCloseTo(18, 6);
  });

  it("prices Opus higher than Sonnet for identical usage", () => {
    const usage = {
      inputTokens: 1_000,
      outputTokens: 1_000,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    };
    expect(estimateCostUsd("claude-opus-4-8", usage)).toBeGreaterThan(
      estimateCostUsd("claude-sonnet-4-6", usage),
    );
  });

  it("applies the cache-read discount (~10% of base input)", () => {
    // 1M cache-read tokens on Sonnet: $3 * 0.1 = $0.30
    const cost = estimateCostUsd("claude-sonnet-4-6", {
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 1_000_000,
      cacheWriteTokens: 0,
    });
    expect(cost).toBeCloseTo(0.3, 6);
  });

  it("applies the cache-write premium (~125% of base input)", () => {
    // 1M cache-write tokens on Sonnet: $3 * 1.25 = $3.75
    const cost = estimateCostUsd("claude-sonnet-4-6", {
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 0,
      cacheWriteTokens: 1_000_000,
    });
    expect(cost).toBeCloseTo(3.75, 6);
  });

  it("returns 0 for an unknown model rather than guessing", () => {
    expect(
      estimateCostUsd("gpt-4o", {
        inputTokens: 1_000_000,
        outputTokens: 1_000_000,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      }),
    ).toBe(0);
  });
});

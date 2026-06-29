import type { SpecModelId } from "@/lib/models";

/** USD per single token, per model. Source: Anthropic pricing ($ per 1M tokens). */
const PRICING: Record<SpecModelId, { input: number; output: number }> = {
  "claude-sonnet-4-6": { input: 3 / 1_000_000, output: 15 / 1_000_000 },
  "claude-opus-4-8": { input: 5 / 1_000_000, output: 25 / 1_000_000 },
};

// Prompt-caching pricing is expressed relative to the base input price.
const CACHE_READ_MULTIPLIER = 0.1; // cached reads cost ~10% of base input
const CACHE_WRITE_MULTIPLIER = 1.25; // 5-minute (ephemeral) cache writes cost ~125%

export interface TokenCounts {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
}

/**
 * Estimates the USD cost of a generation from its token counts. `inputTokens`
 * is the uncached remainder (cached reads/writes are billed separately at the
 * multipliers above). Unknown models return 0 rather than guessing a price.
 */
export function estimateCostUsd(model: string, tokens: TokenCounts): number {
  const price = PRICING[model as SpecModelId];
  if (!price) return 0;

  const cost =
    tokens.inputTokens * price.input +
    tokens.outputTokens * price.output +
    tokens.cacheReadTokens * price.input * CACHE_READ_MULTIPLIER +
    tokens.cacheWriteTokens * price.input * CACHE_WRITE_MULTIPLIER;

  // Round to 6 decimals (sub-cent precision) to keep the stored value clean.
  return Math.round(cost * 1_000_000) / 1_000_000;
}

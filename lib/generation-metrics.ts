import type { SupabaseClient } from "@supabase/supabase-js";
import { estimateCostUsd } from "@/lib/pricing";

/**
 * Token usage as reported by the Anthropic SDK's final message. Cache fields are
 * optional/nullable because they're only present when prompt caching is in play.
 */
export interface GenerationUsage {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
}

export interface GenerationEvent {
  kind: "spec" | "backlog";
  userId: string;
  model: string;
  locale: string;
  status: "success" | "error";
  latencyMs: number;
  errorKind?: string;
  usage?: GenerationUsage;
}

/**
 * Records one generation as a row in `generation_events` for observability
 * (volume, cost, error rate, latency, cache hit rate, model adoption).
 *
 * Stores metadata only — never the user's idea or the generated content.
 *
 * Never throws: a logging failure must not break generation. Any error is
 * logged server-side and swallowed.
 */
export async function recordGeneration(
  supabase: SupabaseClient,
  event: GenerationEvent,
): Promise<void> {
  try {
    const inputTokens = event.usage?.input_tokens ?? 0;
    const outputTokens = event.usage?.output_tokens ?? 0;
    const cacheReadTokens = event.usage?.cache_read_input_tokens ?? 0;
    const cacheWriteTokens = event.usage?.cache_creation_input_tokens ?? 0;

    const estimatedCostUsd = estimateCostUsd(event.model, {
      inputTokens,
      outputTokens,
      cacheReadTokens,
      cacheWriteTokens,
    });

    const { error } = await supabase.from("generation_events").insert({
      user_id: event.userId,
      kind: event.kind,
      model: event.model,
      locale: event.locale,
      status: event.status,
      error_kind: event.errorKind ?? null,
      latency_ms: event.latencyMs,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      cache_read_tokens: cacheReadTokens,
      cache_write_tokens: cacheWriteTokens,
      estimated_cost_usd: estimatedCostUsd,
    });

    if (error) {
      console.error("Failed to record generation event:", error.message);
    }
  } catch (err) {
    console.error("Failed to record generation event:", err);
  }
}

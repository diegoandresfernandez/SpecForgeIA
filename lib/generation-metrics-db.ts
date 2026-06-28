import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/** One row of the `generation_events` table, limited to the analytics columns. */
export interface GenerationRow {
  kind: string;
  model: string;
  status: string;
  latency_ms: number;
  cache_read_tokens: number;
  estimated_cost_usd: number;
  created_at: string;
}

export interface GenerationMetrics {
  rangeDays: number;
  total: number;
  success: number;
  errors: number;
  errorRate: number; // 0..1
  totalCostUsd: number;
  avgLatencyMs: number;
  cacheHitRate: number; // fraction of successful generations served from cache
  byModel: { model: string; count: number; costUsd: number }[];
  byKind: { kind: string; count: number }[];
  daily: { date: string; count: number; costUsd: number }[];
}

/**
 * Aggregates raw generation rows into the dashboard summary. Pure — no I/O — so
 * the aggregation logic is unit-testable without a database.
 */
export function computeGenerationMetrics(
  rows: GenerationRow[],
  rangeDays: number,
): GenerationMetrics {
  const total = rows.length;
  const success = rows.filter((r) => r.status === "success").length;
  const errors = total - success;

  const totalCostUsd = rows.reduce((sum, r) => sum + (r.estimated_cost_usd ?? 0), 0);
  const avgLatencyMs =
    total === 0
      ? 0
      : Math.round(rows.reduce((sum, r) => sum + (r.latency_ms ?? 0), 0) / total);

  const cachedSuccess = rows.filter(
    (r) => r.status === "success" && (r.cache_read_tokens ?? 0) > 0,
  ).length;
  const cacheHitRate = success === 0 ? 0 : cachedSuccess / success;

  const modelMap = new Map<string, { count: number; costUsd: number }>();
  const kindMap = new Map<string, number>();
  const dayMap = new Map<string, { count: number; costUsd: number }>();

  for (const r of rows) {
    const m = modelMap.get(r.model) ?? { count: 0, costUsd: 0 };
    m.count += 1;
    m.costUsd += r.estimated_cost_usd ?? 0;
    modelMap.set(r.model, m);

    kindMap.set(r.kind, (kindMap.get(r.kind) ?? 0) + 1);

    const day = (r.created_at ?? "").slice(0, 10);
    if (day) {
      const d = dayMap.get(day) ?? { count: 0, costUsd: 0 };
      d.count += 1;
      d.costUsd += r.estimated_cost_usd ?? 0;
      dayMap.set(day, d);
    }
  }

  return {
    rangeDays,
    total,
    success,
    errors,
    errorRate: total === 0 ? 0 : errors / total,
    totalCostUsd,
    avgLatencyMs,
    cacheHitRate,
    byModel: [...modelMap.entries()]
      .map(([model, v]) => ({ model, ...v }))
      .sort((a, b) => b.count - a.count),
    byKind: [...kindMap.entries()]
      .map(([kind, count]) => ({ kind, count }))
      .sort((a, b) => b.count - a.count),
    daily: [...dayMap.entries()]
      .map(([date, v]) => ({ date, ...v }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  };
}

/**
 * Reads the last `days` of generation events with the service-role client (the
 * table has no client-facing select policy) and returns the aggregated summary.
 */
export async function getGenerationMetrics(days = 30): Promise<GenerationMetrics> {
  const supabase = createSupabaseAdminClient();
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("generation_events")
    .select(
      "kind, model, status, latency_ms, cache_read_tokens, estimated_cost_usd, created_at",
    )
    .gte("created_at", cutoff);

  if (error) {
    throw new Error(`Failed to load generation metrics: ${error.message}`);
  }

  return computeGenerationMetrics((data ?? []) as GenerationRow[], days);
}

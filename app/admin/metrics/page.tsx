import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import {
  getGenerationMetrics,
  type GenerationMetrics,
} from "@/lib/generation-metrics-db";

export const dynamic = "force-dynamic";

const RANGE_DAYS = 30;

function fmtCost(usd: number): string {
  return usd >= 1 ? `$${usd.toFixed(2)}` : `$${usd.toFixed(4)}`;
}

function fmtPct(fraction: number): string {
  return `${(fraction * 100).toFixed(1)}%`;
}

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div
      className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5"
      style={{ boxShadow: "var(--shadow-sm)" }}
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-3)]">
        {label}
      </div>
      <div className="mt-2 text-3xl font-semibold text-[var(--ink)]">{value}</div>
      {hint && <div className="mt-1 text-xs text-[var(--ink-3)]">{hint}</div>}
    </div>
  );
}

function Dashboard({ metrics }: { metrics: GenerationMetrics }) {
  const maxDaily = Math.max(1, ...metrics.daily.map((d) => d.count));

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Generations" value={String(metrics.total)} hint={`last ${metrics.rangeDays} days`} />
        <StatCard label="Error rate" value={fmtPct(metrics.errorRate)} hint={`${metrics.errors} errors`} />
        <StatCard label="Est. cost" value={fmtCost(metrics.totalCostUsd)} hint="USD, estimated" />
        <StatCard label="Avg latency" value={`${metrics.avgLatencyMs} ms`} />
        <StatCard label="Cache hit rate" value={fmtPct(metrics.cacheHitRate)} hint="of successful gens" />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-[var(--ink-2)]">By model</h2>
        <div
          className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]"
          style={{ boxShadow: "var(--shadow-sm)" }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--ink-3)]">
                <th className="px-4 py-2 font-medium">Model</th>
                <th className="px-4 py-2 font-medium">Generations</th>
                <th className="px-4 py-2 font-medium">Est. cost</th>
              </tr>
            </thead>
            <tbody>
              {metrics.byModel.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-3 text-[var(--ink-3)]">No data</td></tr>
              ) : (
                metrics.byModel.map((m) => (
                  <tr key={m.model} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-4 py-2 font-mono text-[var(--ink)]">{m.model}</td>
                    <td className="px-4 py-2 text-[var(--ink-2)]">{m.count}</td>
                    <td className="px-4 py-2 text-[var(--ink-2)]">{fmtCost(m.costUsd)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-[var(--ink-2)]">By kind</h2>
        <div className="flex flex-wrap gap-3">
          {metrics.byKind.length === 0 ? (
            <span className="text-sm text-[var(--ink-3)]">No data</span>
          ) : (
            metrics.byKind.map((k) => (
              <div
                key={k.kind}
                className="rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-4 py-2 text-sm"
              >
                <span className="font-mono text-[var(--ink)]">{k.kind}</span>
                <span className="ml-2 text-[var(--ink-2)]">{k.count}</span>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-[var(--ink-2)]">
          Daily volume (last {metrics.rangeDays} days)
        </h2>
        {metrics.daily.length === 0 ? (
          <span className="text-sm text-[var(--ink-3)]">No data</span>
        ) : (
          <div className="flex flex-col gap-1.5">
            {metrics.daily.map((d) => (
              <div key={d.date} className="flex items-center gap-3 text-xs">
                <span className="w-24 shrink-0 font-mono text-[var(--ink-3)]">{d.date}</span>
                <div className="h-4 flex-1 overflow-hidden rounded-[4px] bg-[var(--surface-2)]">
                  <div
                    className="h-full rounded-[4px] bg-[var(--accent)]"
                    style={{ width: `${(d.count / maxDaily) * 100}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right tabular-nums text-[var(--ink-2)]">{d.count}</span>
                <span className="w-20 shrink-0 text-right tabular-nums text-[var(--ink-3)]">{fmtCost(d.costUsd)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default async function AdminMetricsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in");
  if (!isAdminEmail(user.email)) redirect("/generator");

  let metrics: GenerationMetrics | null = null;
  let loadError: string | null = null;
  try {
    metrics = await getGenerationMetrics(RANGE_DAYS);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load metrics.";
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <nav
        className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--surface)]"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <div className="flex w-full items-center justify-between px-6 py-3">
          <span className="text-[17px] font-semibold text-[var(--ink)]">
            AI Spec Forge — Metrics
          </span>
          <Link
            href="/generator"
            className="rounded-[10px] border border-[var(--border-2)] px-4 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] transition-colors"
          >
            Back to generator
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-[1000px] px-6 py-10">
        <h1 className="mb-8 font-serif text-[36px] leading-[1.1] text-[var(--ink)]">
          Generation metrics
        </h1>

        {loadError ? (
          <div className="rounded-[10px] border border-[var(--bad)] bg-[var(--bad-soft)] px-4 py-3 text-sm text-[var(--bad)]">
            {loadError}
            <div className="mt-1 text-[var(--ink-3)]">
              Ensure <code>SUPABASE_SERVICE_ROLE_KEY</code> is set and the{" "}
              <code>generation_events</code> table exists.
            </div>
          </div>
        ) : (
          metrics && <Dashboard metrics={metrics} />
        )}
      </main>
    </div>
  );
}

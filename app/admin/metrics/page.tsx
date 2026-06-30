import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { LOCALE_COOKIE_NAME, normalizeLocale } from "@/lib/i18n/config";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import {
  getGenerationMetrics,
  type GenerationMetrics,
} from "@/lib/generation-metrics-db";

export const dynamic = "force-dynamic";

const RANGE_DAYS = 30;

type MetricsMessages = Messages["metrics"];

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

function Dashboard({ metrics, t }: { metrics: GenerationMetrics; t: MetricsMessages }) {
  const maxDaily = Math.max(1, ...metrics.daily.map((d) => d.count));

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label={t.generations}
          value={String(metrics.total)}
          hint={t.rangeNote.replace("{{days}}", String(metrics.rangeDays))}
        />
        <StatCard
          label={t.errorRate}
          value={fmtPct(metrics.errorRate)}
          hint={t.errorsCount.replace("{{n}}", String(metrics.errors))}
        />
        <StatCard label={t.estCost} value={fmtCost(metrics.totalCostUsd)} hint={t.estCostHint} />
        <StatCard label={t.avgLatency} value={`${metrics.avgLatencyMs} ms`} />
        <StatCard label={t.cacheHitRate} value={fmtPct(metrics.cacheHitRate)} hint={t.cacheHitHint} />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-[var(--ink-2)]">{t.byModel}</h2>
        <div
          className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]"
          style={{ boxShadow: "var(--shadow-sm)" }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--ink-3)]">
                <th className="px-4 py-2 font-medium">{t.modelCol}</th>
                <th className="px-4 py-2 font-medium">{t.generationsCol}</th>
                <th className="px-4 py-2 font-medium">{t.costCol}</th>
              </tr>
            </thead>
            <tbody>
              {metrics.byModel.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-3 text-[var(--ink-3)]">{t.noData}</td></tr>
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
        <h2 className="mb-3 text-sm font-semibold text-[var(--ink-2)]">{t.byKind}</h2>
        <div className="flex flex-wrap gap-3">
          {metrics.byKind.length === 0 ? (
            <span className="text-sm text-[var(--ink-3)]">{t.noData}</span>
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
          {t.dailyVolume.replace("{{days}}", String(metrics.rangeDays))}
        </h2>
        {metrics.daily.length === 0 ? (
          <span className="text-sm text-[var(--ink-3)]">{t.noData}</span>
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

  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  const t = getMessages(locale).metrics;

  let metrics: GenerationMetrics | null = null;
  let loadFailed = false;
  try {
    metrics = await getGenerationMetrics(RANGE_DAYS);
  } catch (err) {
    // Log the internal detail server-side; show a localized generic message.
    console.error("[admin/metrics] failed to load metrics:", err);
    loadFailed = true;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <nav
        className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--surface)]"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <div className="flex w-full items-center justify-between px-6 py-3">
          <span className="text-[17px] font-semibold text-[var(--ink)]">{t.navTitle}</span>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <ThemeToggle />
            <Link
              href="/generator"
              className="rounded-[10px] border border-[var(--border-2)] px-4 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] transition-colors"
            >
              {t.back}
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-[1000px] px-6 py-10">
        <h1 className="mb-8 font-serif text-[36px] leading-[1.1] text-[var(--ink)]">{t.title}</h1>

        {loadFailed ? (
          <div className="rounded-[10px] border border-[var(--bad)] bg-[var(--bad-soft)] px-4 py-3 text-sm text-[var(--bad)]">
            {t.loadFailed}
            <div className="mt-1 text-[var(--ink-3)]">{t.loadFailedHint}</div>
          </div>
        ) : (
          metrics && <Dashboard metrics={metrics} t={t} />
        )}
      </main>
    </div>
  );
}

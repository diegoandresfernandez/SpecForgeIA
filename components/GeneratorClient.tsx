"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SpecForm from "@/components/SpecForm";
import SpecOutput from "@/components/SpecOutput";
import SpecSkeleton from "@/components/SpecSkeleton";
import SpecHistoryPanel from "@/components/SpecHistoryPanel";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import ThemeToggle from "@/components/ThemeToggle";
import { useI18n } from "@/components/i18n/I18nProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { saveSpecDB, type SpecEntryDB } from "@/lib/spec-history-db";
import type { Spec } from "@/lib/validate-spec";

function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-[var(--ink)]">
        <span className="font-serif italic text-[var(--bg)] text-lg leading-none">S</span>
      </div>
      <span className="text-[17px] font-semibold text-[var(--ink)]">AI Spec Forge</span>
    </div>
  );
}

interface GeneratorClientProps {
  isAdmin?: boolean;
}

export default function GeneratorClient({ isAdmin = false }: GeneratorClientProps) {
  const router = useRouter();
  const { messages: t } = useI18n();
  const [spec, setSpec] = useState<Spec | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentSpecId, setCurrentSpecId] = useState<string | null>(null);
  const [formResetSignal, setFormResetSignal] = useState(0);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ((isStreaming || spec) && outputRef.current) {
      outputRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isStreaming, spec]);

  async function handleResult(nextSpec: Spec) {
    try {
      const entry = await saveSpecDB(nextSpec);
      setCurrentSpecId(entry.id);
      setHistoryRefresh((v) => v + 1);
      setIsStreaming(false);
      setSpec(nextSpec);
    } catch (err) {
      console.error("Failed to save spec:", err);
      setIsStreaming(false);
    }
  }

  function handleReset() {
    setSpec(null);
    setIsStreaming(false);
    setCurrentSpecId(null);
    setFormResetSignal((v) => v + 1);
  }

  function handleSelectHistory(entry: SpecEntryDB) {
    setSpec(entry.spec_json);
    setCurrentSpecId(entry.id);
    setIsStreaming(false);
  }

  function handleSpecUpdated(updated: Spec) {
    setSpec(updated);
    setHistoryRefresh((v) => v + 1);
  }

  function handleDeleteHistory(id: string) {
    setHistoryRefresh((v) => v + 1);
    if (currentSpecId === id) {
      setSpec(null);
      setCurrentSpecId(null);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push("/sign-in");
    } catch (err) {
      console.error("Logout failed:", err);
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      <nav className="sticky top-0 z-10 shrink-0 border-b border-[var(--border)] bg-[var(--surface)]" style={{ boxShadow: "var(--shadow-sm)" }}>
        <div className="flex w-full items-center justify-between px-6 py-3">
          <Wordmark />
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/admin/metrics"
                className="rounded-[10px] border border-[var(--border-2)] px-4 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] transition-colors"
              >
                Metrics
              </Link>
            )}
            <LanguageSelector />
            <ThemeToggle />
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-[10px] border border-[var(--border-2)] px-4 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loggingOut ? `${t.auth.signOut}...` : t.auth.signOut}
            </button>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        <SpecHistoryPanel
          currentId={currentSpecId}
          refreshKey={historyRefresh}
          onSelect={handleSelectHistory}
          onDelete={handleDeleteHistory}
        />

        <main className="flex-1 overflow-y-auto px-4 py-10">
          <div className="mx-auto max-w-[760px]">
            <div className="mb-8 text-center">
              <h1 className="font-serif text-[40px] leading-[1.1] text-[var(--ink)] mb-2">
                {t.generator.title}
              </h1>
              <p className="text-[var(--ink-2)]">{t.generator.subtitle}</p>
            </div>

            <div
              className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
              style={{ boxShadow: "var(--shadow-sm)" }}
            >
              <SpecForm
                key={formResetSignal}
                onResult={handleResult}
                onStreamingChange={setIsStreaming}
                autoFocusDescription={formResetSignal > 0}
              />
            </div>

            {!isStreaming && !spec && (
              <div className="mt-12 text-center">
                <p className="font-serif italic text-[var(--ink-3)] text-lg mb-1">
                  {t.generator.emptyTitle}
                </p>
                <p className="text-sm text-[var(--ink-3)]">{t.generator.emptyHint}</p>
              </div>
            )}

            {isStreaming && !spec && (
              <div ref={outputRef} className="mt-10">
                <SpecSkeleton />
              </div>
            )}

            {spec && (
              <div ref={outputRef} className="mt-10">
                <SpecOutput spec={spec} specId={currentSpecId ?? undefined} onReset={handleReset} onSpecUpdated={handleSpecUpdated} />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

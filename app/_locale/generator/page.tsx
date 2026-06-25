"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import SpecForm from "@/components/SpecForm";
import SpecOutput from "@/components/SpecOutput";
import SpecSkeleton from "@/components/SpecSkeleton";
import SpecHistoryPanel from "@/components/SpecHistoryPanel";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import { useI18n } from "@/components/i18n/I18nProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { saveSpecDB, type SpecEntryDB } from "@/lib/spec-history-db";
import type { Spec } from "@/lib/validate-spec";
import { DEFAULT_LOCALE, isValidLocale, type AppLocale } from "@/lib/i18n/config";

function LogoIcon() {
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600">
      <svg
        className="h-4 w-4 text-white"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    </div>
  );
}

export default function GeneratorPage() {
  const router = useRouter();
  const params = useParams<{ locale?: string }>();
  const { locale: contextLocale, messages: t } = useI18n();

  const locale = useMemo<AppLocale>(() => {
    const value = params?.locale;
    return value && isValidLocale(value) ? value : contextLocale || DEFAULT_LOCALE;
  }, [params?.locale, contextLocale]);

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
      setHistoryRefresh((value) => value + 1);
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
    setFormResetSignal((value) => value + 1);
  }

  function handleSelectHistory(entry: SpecEntryDB) {
    setSpec(entry.spec_json);
    setCurrentSpecId(entry.id);
    setIsStreaming(false);
  }

  function handleDeleteHistory(id: string) {
    setHistoryRefresh((value) => value + 1);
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
      router.push(`/${locale}/sign-in`);
    } catch (err) {
      console.error("Logout failed:", err);
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 flex flex-col">
      <nav className="sticky top-0 z-10 shrink-0 border-b border-gray-200/60 bg-white/80 backdrop-blur-md px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <LogoIcon />
          <span className="font-bold text-gray-900">{t.landing.title}</span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSelector locale={locale} />
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-lg border border-gray-200 bg-white px-4 py-1.5 text-sm font-medium text-gray-600 shadow-sm hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loggingOut ? `${t.auth.signOut}...` : t.auth.signOut}
          </button>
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
          <div className="mx-auto max-w-3xl">
            <div className="mb-10 text-center">
              <h1 className="mb-2 text-4xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                {t.generator.title}
              </h1>
              <p className="text-gray-500">{t.generator.subtitle}</p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white/90 backdrop-blur-sm p-6 shadow-sm">
              <SpecForm
                key={formResetSignal}
                onResult={handleResult}
                onStreamingChange={setIsStreaming}
                autoFocusDescription={formResetSignal > 0}
              />
            </div>

            {isStreaming && !spec && (
              <div ref={outputRef} className="mt-10">
                <SpecSkeleton />
              </div>
            )}

            {spec && (
              <div ref={outputRef} className="mt-10">
                <SpecOutput spec={spec} onReset={handleReset} />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

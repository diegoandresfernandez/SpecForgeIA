"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { listSpecsDB, deleteSpecDB } from "@/lib/spec-history-db";
import type { SpecEntryDB } from "@/lib/spec-history-db";

interface SpecHistoryPanelProps {
  currentId: string | null;
  refreshKey: number;
  onSelect: (entry: SpecEntryDB) => void;
  onDelete: (id: string) => void;
}

function formatRelativeDate(
  iso: string,
  labels: { justNow: string; minutesAgo: string; hoursAgo: string; daysAgo: string },
): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return labels.justNow;
  if (minutes < 60) return `${minutes}${labels.minutesAgo}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}${labels.hoursAgo}`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}${labels.daysAgo}`;
  return new Date(iso).toLocaleDateString();
}

export default function SpecHistoryPanel({
  currentId,
  refreshKey,
  onSelect,
  onDelete,
}: SpecHistoryPanelProps) {
  const { messages: t } = useI18n();
  const [isOpen, setIsOpen] = useState(true);
  const [entries, setEntries] = useState<SpecEntryDB[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSpecs() {
      setLoading(true);
      setError(null);
      try {
        const specs = await listSpecsDB();
        setEntries(specs);
      } catch (err) {
        setError(err instanceof Error ? err.message : t.history.loadError);
      } finally {
        setLoading(false);
      }
    }
    loadSpecs();
  }, [refreshKey, t.history.loadError]);

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    try {
      await deleteSpecDB(id);
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
      onDelete(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.history.deleteError);
    }
  }

  return (
    <aside
      className={`flex flex-col shrink-0 border-r border-[var(--border)] bg-[var(--surface-2)] transition-all duration-300 ${
        isOpen ? "w-[268px]" : "w-12"
      }`}
    >
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center justify-center h-12 w-12 shrink-0 text-[var(--ink-3)] hover:text-[var(--accent)] hover:bg-[var(--surface)] transition-colors"
        title={isOpen ? t.history.collapse : t.history.expand}
        aria-label={isOpen ? t.history.collapse : t.history.expand}
      >
        <svg
          className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "" : "rotate-180"}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="px-4 pb-3 border-b border-[var(--border)]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-3)]">
              {t.history.title}
            </p>
          </div>

          <ul className="flex-1 overflow-y-auto py-2">
            {loading && (
              <li className="px-4 py-6 text-center">
                <p className="text-xs text-[var(--ink-3)]">{t.history.loading}</p>
              </li>
            )}

            {error && !loading && (
              <li className="px-4 py-6 text-center">
                <p className="text-xs text-[var(--bad)]">{error}</p>
              </li>
            )}

            {!loading && !error && entries.length === 0 && (
              <li className="px-4 py-6 text-center">
                <p className="text-xs text-[var(--ink-3)] leading-relaxed">
                  {t.history.empty}
                  <br />
                  {t.history.emptyHint}
                </p>
              </li>
            )}

            {entries.map((entry) => {
              const isActive = entry.id === currentId;
              return (
                <li key={entry.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelect(entry)}
                    onKeyDown={(e) => e.key === "Enter" && onSelect(entry)}
                    className={`group w-full text-left px-4 py-3 flex flex-col gap-0.5 transition-colors cursor-pointer border-l-2 ${
                      isActive
                        ? "bg-[var(--surface)] border-[var(--accent-border)]"
                        : "border-transparent hover:bg-[var(--surface)]"
                    }`}
                    style={isActive ? { boxShadow: "var(--shadow-sm)" } : {}}
                  >
                    <span
                      className={`text-xs font-medium leading-snug line-clamp-2 ${
                        isActive ? "text-[var(--ink)]" : "text-[var(--ink-2)]"
                      }`}
                    >
                      {entry.project_name}
                    </span>
                    <div className="flex items-center justify-between mt-1">
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? "text-[var(--accent)]" : "text-[var(--ink-3)]"
                        }`}
                      >
                        {formatRelativeDate(entry.created_at, {
                          justNow: t.history.justNow,
                          minutesAgo: t.history.minutesAgo,
                          hoursAgo: t.history.hoursAgo,
                          daysAgo: t.history.daysAgo,
                        })}
                      </span>
                      <button
                        onClick={(e) => handleDelete(e, entry.id)}
                        className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-[var(--ink-3)] hover:text-[var(--bad)] hover:bg-[var(--bad-soft)] transition-all"
                        title={t.history.delete}
                        aria-label={t.history.delete}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3 h-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </aside>
  );
}

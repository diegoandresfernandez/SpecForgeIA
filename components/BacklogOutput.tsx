"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Backlog, BacklogTask } from "@/lib/backlog-types";
import { updateBacklogDB } from "@/lib/backlog-db";
import {
  formatForGitHub,
  formatForNotion,
  formatForClickUp,
  formatForJira,
} from "@/lib/backlog-export";
import BacklogEditor from "@/components/backlog-editor/BacklogEditor";

const TASK_TYPE_STYLES: Record<
  BacklogTask["type"],
  { bg: string; text: string; border: string }
> = {
  frontend: {
    bg: "var(--accent-soft)",
    text: "var(--accent)",
    border: "var(--accent-border)",
  },
  backend: {
    bg: "var(--good-soft)",
    text: "var(--good)",
    border: "var(--good)",
  },
  design: {
    bg: "var(--surface-3)",
    text: "var(--ink-2)",
    border: "var(--border-2)",
  },
  testing: {
    bg: "var(--bad-soft)",
    text: "var(--bad)",
    border: "var(--bad)",
  },
};

function TaskTypeBadge({ type }: { type: BacklogTask["type"] }) {
  const { messages: t } = useI18n();
  const style = TASK_TYPE_STYLES[type] ?? TASK_TYPE_STYLES.design;
  const label = t.backlog.taskTypes[type] ?? type;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide border"
      style={{
        background: style.bg,
        color: style.text,
        borderColor: style.border,
      }}
    >
      {label}
    </span>
  );
}

function CopyExportButton({
  label,
  getText,
}: {
  label: string;
  getText: () => string;
}) {
  const [copied, setCopied] = useState(false);
  const { messages: t } = useI18n();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-3 py-1 font-mono text-[11px] text-[var(--accent)] hover:bg-[var(--accent-border)] transition-colors"
    >
      {copied ? t.backlog.copied : label}
    </button>
  );
}

interface BacklogOutputProps {
  backlog: Backlog;
  backlogId: string | null;
  onBacklogUpdated: (backlog: Backlog) => void;
}

export default function BacklogOutput({ backlog, backlogId, onBacklogUpdated }: BacklogOutputProps) {
  const { messages: t } = useI18n();
  const [openEpics, setOpenEpics] = useState<Set<number>>(new Set([0]));
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState<Backlog | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function toggleEpic(index: number) {
    setOpenEpics((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  function startEdit() {
    setEditDraft(JSON.parse(JSON.stringify(backlog)));
    setIsEditing(true);
    setSaveError(null);
  }

  function cancelEdit() {
    setIsEditing(false);
    setEditDraft(null);
    setSaveError(null);
  }

  async function saveBacklogEdits() {
    if (!editDraft || !backlogId) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const updated = await updateBacklogDB(backlogId, editDraft);
      onBacklogUpdated(updated.backlog_json);
      setIsEditing(false);
      setEditDraft(null);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.output.saving);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section
      className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
      style={{ boxShadow: "var(--shadow-sm)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-[var(--accent)]">07</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
            {t.backlog.title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!isEditing && (
            <>
              <CopyExportButton label={t.backlog.copyJira} getText={() => formatForJira(backlog)} />
              <CopyExportButton label={t.backlog.copyNotion} getText={() => formatForNotion(backlog)} />
              <CopyExportButton label={t.backlog.copyGitHub} getText={() => formatForGitHub(backlog)} />
              <CopyExportButton label={t.backlog.copyClickUp} getText={() => formatForClickUp(backlog)} />
              {backlogId && (
                <button
                  onClick={startEdit}
                  className="flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  {t.backlog.edit}
                </button>
              )}
            </>
          )}
          {isEditing && (
            <>
              <button
                onClick={cancelEdit}
                disabled={isSaving}
                className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {t.output.cancel}
              </button>
              <button
                onClick={saveBacklogEdits}
                disabled={isSaving}
                className="rounded-[8px] bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
              >
                {isSaving ? t.output.saving : t.output.save}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Body */}
      {isEditing && editDraft ? (
        <>
          <BacklogEditor draft={editDraft} onChange={setEditDraft} />
          {saveError && <p className="mt-3 text-sm text-[var(--bad)]">{saveError}</p>}
        </>
      ) : (
        <div className="flex flex-col gap-3">
          {backlog.epics.map((epic, epicIndex) => {
            const isOpen = openEpics.has(epicIndex);
            return (
              <div
                key={epicIndex}
                className="rounded-[14px] border border-[var(--border)] overflow-hidden"
              >
                {/* Epic header */}
                <button
                  onClick={() => toggleEpic(epicIndex)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-[var(--surface-3)] hover:bg-[var(--surface-2)] transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] flex-shrink-0">
                      {epicIndex + 1}
                    </span>
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--ink-3)] mb-0.5">
                        {t.backlog.epic}
                      </p>
                      <p className="font-semibold text-[var(--ink)] text-sm">
                        {epic.title}
                      </p>
                    </div>
                  </div>
                  <svg
                    className={`h-4 w-4 text-[var(--ink-3)] flex-shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Epic body */}
                {isOpen && (
                  <div className="px-4 pb-4 pt-3 bg-[var(--surface)]">
                    <p className="text-sm text-[var(--ink-3)] mb-4 pl-9">
                      {epic.description}
                    </p>
                    <div className="flex flex-col gap-3 pl-9">
                      {epic.stories.map((story, storyIndex) => (
                        <div
                          key={storyIndex}
                          className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-3)] p-4"
                        >
                          <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--ink-3)] mb-1">
                            {t.backlog.story}
                          </p>
                          <p className="font-medium text-[var(--ink)] text-sm mb-3">
                            {story.title}
                          </p>

                          {/* Acceptance Criteria */}
                          <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--good)] mb-2">
                            {t.backlog.acceptanceCriteria}
                          </p>
                          <ul className="flex flex-col gap-1 mb-3">
                            {story.acceptance_criteria.map((ac, acIndex) => (
                              <li
                                key={acIndex}
                                className="flex items-start gap-2 text-sm text-[var(--ink-2)]"
                              >
                                <svg
                                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--good)]"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2.5}
                                  aria-hidden="true"
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                                {ac}
                              </li>
                            ))}
                          </ul>

                          {/* Technical Tasks */}
                          <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--ink-3)] mb-2">
                            {t.backlog.tasks}
                          </p>
                          <ul className="flex flex-col gap-1.5">
                            {story.tasks.map((task, taskIndex) => (
                              <li
                                key={taskIndex}
                                className="flex items-center gap-2 text-sm text-[var(--ink-2)]"
                              >
                                <TaskTypeBadge type={task.type} />
                                <span>{task.title}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import type { Backlog, BacklogTask } from "@/lib/backlog-types";

const INPUT_CLASS =
  "w-full rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] transition-colors";

const REMOVE_BTN_CLASS =
  "flex-shrink-0 rounded-[8px] border border-[var(--border)] px-2 py-2 text-xs text-[var(--ink-3)] hover:text-[var(--bad)] hover:border-[var(--bad)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors";

const TASK_TYPES: BacklogTask["type"][] = ["frontend", "backend", "design", "testing"];

function RemoveIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

interface BacklogEditorProps {
  draft: Backlog;
  onChange: (backlog: Backlog) => void;
}

export default function BacklogEditor({ draft, onChange }: BacklogEditorProps) {
  const { messages: t } = useI18n();

  function setEpicField(epicIdx: number, patch: { title?: string; description?: string }) {
    onChange({
      epics: draft.epics.map((e, i) => (i === epicIdx ? { ...e, ...patch } : e)),
    });
  }

  function setStoryTitle(epicIdx: number, storyIdx: number, value: string) {
    onChange({
      epics: draft.epics.map((e, i) =>
        i === epicIdx
          ? { ...e, stories: e.stories.map((s, j) => (j === storyIdx ? { ...s, title: value } : s)) }
          : e
      ),
    });
  }

  function setAC(epicIdx: number, storyIdx: number, acIdx: number, value: string) {
    onChange({
      epics: draft.epics.map((e, i) =>
        i === epicIdx
          ? {
              ...e,
              stories: e.stories.map((s, j) =>
                j === storyIdx
                  ? { ...s, acceptance_criteria: s.acceptance_criteria.map((ac, k) => (k === acIdx ? value : ac)) }
                  : s
              ),
            }
          : e
      ),
    });
  }

  function addAC(epicIdx: number, storyIdx: number) {
    onChange({
      epics: draft.epics.map((e, i) =>
        i === epicIdx
          ? {
              ...e,
              stories: e.stories.map((s, j) =>
                j === storyIdx ? { ...s, acceptance_criteria: [...s.acceptance_criteria, ""] } : s
              ),
            }
          : e
      ),
    });
  }

  function removeAC(epicIdx: number, storyIdx: number, acIdx: number) {
    onChange({
      epics: draft.epics.map((e, i) =>
        i === epicIdx
          ? {
              ...e,
              stories: e.stories.map((s, j) =>
                j === storyIdx
                  ? { ...s, acceptance_criteria: s.acceptance_criteria.filter((_, k) => k !== acIdx) }
                  : s
              ),
            }
          : e
      ),
    });
  }

  function setTaskField(
    epicIdx: number,
    storyIdx: number,
    taskIdx: number,
    patch: Partial<BacklogTask>
  ) {
    onChange({
      epics: draft.epics.map((e, i) =>
        i === epicIdx
          ? {
              ...e,
              stories: e.stories.map((s, j) =>
                j === storyIdx
                  ? { ...s, tasks: s.tasks.map((tk, k) => (k === taskIdx ? { ...tk, ...patch } : tk)) }
                  : s
              ),
            }
          : e
      ),
    });
  }

  function addTask(epicIdx: number, storyIdx: number) {
    onChange({
      epics: draft.epics.map((e, i) =>
        i === epicIdx
          ? {
              ...e,
              stories: e.stories.map((s, j) =>
                j === storyIdx ? { ...s, tasks: [...s.tasks, { title: "", type: "frontend" }] } : s
              ),
            }
          : e
      ),
    });
  }

  function removeTask(epicIdx: number, storyIdx: number, taskIdx: number) {
    onChange({
      epics: draft.epics.map((e, i) =>
        i === epicIdx
          ? {
              ...e,
              stories: e.stories.map((s, j) =>
                j === storyIdx ? { ...s, tasks: s.tasks.filter((_, k) => k !== taskIdx) } : s
              ),
            }
          : e
      ),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {draft.epics.map((epic, epicIdx) => (
        <div key={epicIdx} className="rounded-[14px] border border-[var(--border)] overflow-hidden">
          {/* Epic header */}
          <div className="px-4 py-3 bg-[var(--surface-3)] flex items-start gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] flex-shrink-0 mt-1">
              {epicIdx + 1}
            </span>
            <div className="flex-1 flex flex-col gap-2">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--ink-3)] mb-1">
                  {t.backlog.epic}
                </p>
                <input
                  type="text"
                  value={epic.title}
                  onChange={(e) => setEpicField(epicIdx, { title: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <textarea
                rows={2}
                value={epic.description}
                onChange={(e) => setEpicField(epicIdx, { description: e.target.value })}
                className="w-full resize-none rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink-2)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
            </div>
          </div>

          {/* Stories */}
          <div className="px-4 pb-4 pt-3 bg-[var(--surface)] flex flex-col gap-3 pl-12">
            {epic.stories.map((story, storyIdx) => (
              <div
                key={storyIdx}
                className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-3)] p-4"
              >
                <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--ink-3)] mb-1">
                  {t.backlog.story}
                </p>
                <input
                  type="text"
                  value={story.title}
                  onChange={(e) => setStoryTitle(epicIdx, storyIdx, e.target.value)}
                  className={`${INPUT_CLASS} font-medium mb-3`}
                />

                {/* Acceptance Criteria */}
                <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--good)] mb-2">
                  {t.backlog.acceptanceCriteria}
                </p>
                <div className="flex flex-col gap-1.5 mb-3">
                  {story.acceptance_criteria.map((ac, acIdx) => (
                    <div key={acIdx} className="flex items-center gap-2">
                      <svg className="h-4 w-4 flex-shrink-0 text-[var(--good)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <input
                        type="text"
                        value={ac}
                        onChange={(e) => setAC(epicIdx, storyIdx, acIdx, e.target.value)}
                        className="flex-1 rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--ink-2)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                      />
                      <button
                        onClick={() => removeAC(epicIdx, storyIdx, acIdx)}
                        disabled={story.acceptance_criteria.length <= 1}
                        className={REMOVE_BTN_CLASS}
                        aria-label={t.output.removeItem}
                      >
                        <RemoveIcon />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addAC(epicIdx, storyIdx)}
                    className="self-start rounded-[8px] border border-dashed border-[var(--border-2)] px-3 py-1 text-xs text-[var(--ink-3)] hover:border-[var(--good)] hover:text-[var(--good)] transition-colors"
                  >
                    + {t.output.addItem}
                  </button>
                </div>

                {/* Tasks */}
                <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[var(--ink-3)] mb-2">
                  {t.backlog.tasks}
                </p>
                <div className="flex flex-col gap-1.5">
                  {story.tasks.map((task, taskIdx) => (
                    <div key={taskIdx} className="flex items-center gap-2">
                      <select
                        value={task.type}
                        onChange={(e) =>
                          setTaskField(epicIdx, storyIdx, taskIdx, { type: e.target.value as BacklogTask["type"] })
                        }
                        className="rounded-[8px] border border-[var(--border-2)] bg-[var(--surface)] px-2 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-wide text-[var(--ink-2)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                      >
                        {TASK_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {t.backlog.taskTypes[type]}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={task.title}
                        onChange={(e) => setTaskField(epicIdx, storyIdx, taskIdx, { title: e.target.value })}
                        className="flex-1 rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--ink-2)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                      />
                      <button
                        onClick={() => removeTask(epicIdx, storyIdx, taskIdx)}
                        disabled={story.tasks.length <= 1}
                        className={REMOVE_BTN_CLASS}
                        aria-label={t.output.removeItem}
                      >
                        <RemoveIcon />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addTask(epicIdx, storyIdx)}
                    className="self-start rounded-[8px] border border-dashed border-[var(--border-2)] px-3 py-1 text-xs text-[var(--ink-3)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    + {t.output.addItem}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import type { Flow } from "@/lib/validate-spec";

const INPUT_CLASS =
  "flex-1 rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] transition-colors";

const REMOVE_BTN_CLASS =
  "flex-shrink-0 rounded-[8px] border border-[var(--border)] px-2 py-2 text-xs text-[var(--ink-3)] hover:text-[var(--bad)] hover:border-[var(--bad)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors";

interface FlowsEditorProps {
  flows: Flow[];
  onChange: (flows: Flow[]) => void;
}

export default function FlowsEditor({ flows, onChange }: FlowsEditorProps) {
  const { messages: t } = useI18n();

  function updateFlow(index: number, patch: Partial<Flow>) {
    onChange(flows.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  }

  function updateStep(flowIndex: number, stepIndex: number, value: string) {
    const steps = flows[flowIndex].steps.map((s, i) => (i === stepIndex ? value : s));
    updateFlow(flowIndex, { steps });
  }

  function addStep(flowIndex: number) {
    updateFlow(flowIndex, { steps: [...flows[flowIndex].steps, ""] });
  }

  function removeStep(flowIndex: number, stepIndex: number) {
    updateFlow(flowIndex, { steps: flows[flowIndex].steps.filter((_, i) => i !== stepIndex) });
  }

  function removeFlow(index: number) {
    onChange(flows.filter((_, i) => i !== index));
  }

  function addFlow() {
    onChange([...flows, { name: "", steps: [""], error_path: "" }]);
  }

  return (
    <div className="flex flex-col gap-4">
      {flows.map((flow, flowIndex) => (
        <div
          key={flowIndex}
          className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-3)] p-4"
        >
          {/* Flow header */}
          <div className="flex items-center gap-2 mb-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] flex-shrink-0">
              {flowIndex + 1}
            </span>
            <input
              type="text"
              value={flow.name}
              onChange={(e) => updateFlow(flowIndex, { name: e.target.value })}
              placeholder="Flow name"
              className={`${INPUT_CLASS} font-semibold`}
            />
            <button
              onClick={() => removeFlow(flowIndex)}
              disabled={flows.length <= 3}
              className={REMOVE_BTN_CLASS}
              title={t.output.removeItem}
              aria-label={t.output.removeItem}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Steps */}
          <div className="mb-3 flex flex-col gap-2 pl-8">
            {flow.steps.map((step, stepIndex) => (
              <div key={stepIndex} className="flex items-center gap-2">
                <span className="flex-shrink-0 flex h-5 w-5 items-center justify-center rounded-[6px] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]">
                  {stepIndex + 1}
                </span>
                <input
                  type="text"
                  value={step}
                  onChange={(e) => updateStep(flowIndex, stepIndex, e.target.value)}
                  className={INPUT_CLASS}
                />
                <button
                  onClick={() => removeStep(flowIndex, stepIndex)}
                  disabled={flow.steps.length <= 1}
                  className={REMOVE_BTN_CLASS}
                  title={t.output.removeItem}
                  aria-label={t.output.removeItem}
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
            <button
              onClick={() => addStep(flowIndex)}
              className="self-start rounded-[8px] border border-dashed border-[var(--border-2)] px-3 py-1 text-xs text-[var(--ink-3)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              + {t.output.addItem}
            </button>
          </div>

          {/* Error path */}
          <div className="flex items-start gap-2 rounded-[10px] bg-[var(--bad-soft)] border border-[var(--bad)] border-opacity-30 px-3 py-2 pl-8">
            <span className="text-xs font-mono font-medium text-[var(--bad)] flex-shrink-0 mt-2">
              {t.output.errorPath}
            </span>
            <input
              type="text"
              value={flow.error_path}
              onChange={(e) => updateFlow(flowIndex, { error_path: e.target.value })}
              className="flex-1 bg-transparent text-sm text-[var(--bad)] focus:outline-none placeholder:text-[var(--bad)] placeholder:opacity-50"
              placeholder="Error path..."
            />
          </div>
        </div>
      ))}

      {flows.length < 5 && (
        <button
          onClick={addFlow}
          className="self-start rounded-[8px] border border-dashed border-[var(--border-2)] px-3 py-1.5 text-sm text-[var(--ink-3)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        >
          + {t.output.addItem}
        </button>
      )}
    </div>
  );
}

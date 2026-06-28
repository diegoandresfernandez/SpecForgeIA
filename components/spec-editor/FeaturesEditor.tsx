"use client";

import { useI18n } from "@/components/i18n/I18nProvider";

const INPUT_CLASS =
  "flex-1 rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] transition-colors";

interface FeaturesEditorProps {
  features: string[];
  onChange: (features: string[]) => void;
}

export default function FeaturesEditor({ features, onChange }: FeaturesEditorProps) {
  const { messages: t } = useI18n();

  function updateItem(index: number, value: string) {
    onChange(features.map((f, i) => (i === index ? value : f)));
  }

  function removeItem(index: number) {
    onChange(features.filter((_, i) => i !== index));
  }

  function addItem() {
    onChange([...features, ""]);
  }

  return (
    <div className="flex flex-col gap-2">
      {features.map((feature, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-5 flex-shrink-0 text-center font-mono text-[11px] text-[var(--ink-3)]">
            {i + 1}
          </span>
          <input
            type="text"
            value={feature}
            onChange={(e) => updateItem(i, e.target.value)}
            className={INPUT_CLASS}
          />
          <button
            onClick={() => removeItem(i)}
            disabled={features.length <= 5}
            className="flex-shrink-0 rounded-[8px] border border-[var(--border)] px-2 py-2 text-xs text-[var(--ink-3)] hover:text-[var(--bad)] hover:border-[var(--bad)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title={t.output.removeItem}
            aria-label={t.output.removeItem}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}

      {features.length < 8 && (
        <button
          onClick={addItem}
          className="mt-1 self-start rounded-[8px] border border-dashed border-[var(--border-2)] px-3 py-1.5 text-sm text-[var(--ink-3)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        >
          + {t.output.addItem}
        </button>
      )}
    </div>
  );
}

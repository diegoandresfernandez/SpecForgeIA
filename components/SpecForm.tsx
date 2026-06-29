"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { validateSpecStructure, type Spec } from "@/lib/validate-spec";
import { SPEC_MODELS, DEFAULT_MODEL, type SpecModelId } from "@/lib/models";
import { ERROR_MARKER } from "@/lib/stream-error";

interface SpecFormProps {
  onResult: (spec: Spec) => void;
  onStreamingChange?: (streaming: boolean) => void;
  autoFocusDescription?: boolean;
}

const MAX_CHARS = 2000;
const MIN_CHARS_FOR_COLOR = 100;

export default function SpecForm({
  onResult,
  onStreamingChange,
  autoFocusDescription = false,
}: SpecFormProps) {
  const { messages: t } = useI18n();
  const [description, setDescription] = useState("");
  const [model, setModel] = useState<SpecModelId>(DEFAULT_MODEL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-spec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, model }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? t.specForm.errorUnexpected);
        return;
      }

      if (!res.body) {
        setError(t.specForm.errorUnexpected);
        return;
      }

      onStreamingChange?.(true);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
        }
      } catch {
        onStreamingChange?.(false);
        setError(t.specForm.errorConnectionLost);
        return;
      }

      onStreamingChange?.(false);

      if (accumulated.includes(ERROR_MARKER)) {
        setError(t.specForm.errorGenerationFailed);
        return;
      }

      let rawText = accumulated.trim();
      if (rawText.startsWith("```")) {
        rawText = rawText
          .replace(/^```(?:json)?\n?/, "")
          .replace(/\n?```$/, "");
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        setError(t.specForm.errorGenerationFailed);
        return;
      }

      if (!validateSpecStructure(parsed)) {
        setError(t.specForm.errorGenerationFailed);
        return;
      }

      onResult(parsed);
    } catch {
      onStreamingChange?.(false);
      setError(t.specForm.errorServer);
    } finally {
      setLoading(false);
    }
  }

  const charCount = description.length;
  const counterActive = charCount >= MIN_CHARS_FOR_COLOR;

  function handleExampleClick(text: string) {
    setDescription(text);
    textareaRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !loading && description.trim()) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="product-description"
            className="text-sm font-medium text-[var(--ink)]"
          >
            {t.specForm.label}
          </label>
          <span
            className={`font-mono text-xs tabular-nums transition-colors ${
              counterActive ? "text-[var(--accent)] font-medium" : "text-[var(--ink-3)]"
            }`}
          >
            {charCount} / {MAX_CHARS}
          </span>
        </div>
        <textarea
          ref={textareaRef}
          id="product-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocusDescription}
          disabled={loading}
          maxLength={MAX_CHARS}
          placeholder={t.specForm.placeholder}
          rows={6}
          className="w-full rounded-[12px] border border-[var(--border-2)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-3)] resize-none focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[120px]"
          onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-soft)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = ""; }}
        />
      </div>

      {!loading && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-[var(--ink-3)] uppercase tracking-[0.08em]">
            {t.specForm.exampleIdeasLabel}
          </span>
          {t.specForm.exampleIdeas.map((idea) => (
            <button
              key={idea.label}
              type="button"
              onClick={() => handleExampleClick(idea.text)}
              className="rounded-full border border-[var(--border-2)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-colors"
            >
              {idea.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <label
          htmlFor="model-select"
          className="font-mono text-[11px] text-[var(--ink-3)] uppercase tracking-[0.08em]"
        >
          {t.specForm.modelLabel}
        </label>
        <select
          id="model-select"
          value={model}
          onChange={(e) => setModel(e.target.value as SpecModelId)}
          disabled={loading}
          className="rounded-[8px] border border-[var(--border-2)] bg-[var(--surface)] px-2.5 py-1 text-sm text-[var(--ink-2)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {SPEC_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label} · {t.specForm.modelTiers[m.tier]}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={loading || !description.trim()}
        className="flex items-center justify-center gap-2 rounded-[10px] bg-[var(--accent)] px-6 py-3 text-base font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-2)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <>
            <svg
              className="h-5 w-5 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {t.specForm.submitting}
          </>
        ) : (
          <>
            <span className="font-mono text-sm leading-none">✦</span>
            {t.specForm.submit}
          </>
        )}
      </button>

      {loading && (
        <p className="text-center text-sm text-[var(--ink-3)] animate-pulse">
          {t.specForm.helperLoading}
        </p>
      )}

      {error && (
        <p className="rounded-[10px] border border-[var(--bad)] bg-[var(--bad-soft)] px-4 py-3 text-sm text-[var(--bad)]">
          {error}
        </p>
      )}
    </form>
  );
}

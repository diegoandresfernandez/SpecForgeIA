"use client";

import { useState, useEffect, useRef } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { downloadMarkdown } from "@/lib/markdown-export";
import { downloadPDF } from "@/lib/pdf-export";
import type { Spec } from "@/lib/validate-spec";
import { isValidBacklog, type Backlog } from "@/lib/backlog-types";
import { ERROR_MARKER } from "@/lib/stream-error";
import { saveBacklogDB, getBacklogBySpecIdDB } from "@/lib/backlog-db";
import { updateSpecDB } from "@/lib/spec-history-db";
import BacklogOutput from "@/components/BacklogOutput";
import SpecSectionHeader from "@/components/spec-editor/SpecSectionHeader";
import FeaturesEditor from "@/components/spec-editor/FeaturesEditor";
import FlowsEditor from "@/components/spec-editor/FlowsEditor";

type SectionKey = "vision" | "users" | "features" | "flows" | "architecture" | "requirements";

interface SpecOutputProps {
  spec: Spec;
  specId?: string;
  onReset: () => void;
  onSpecUpdated: (spec: Spec) => void;
}

function groupFeatures(features: string[]) {
  const user = features.filter((f) => {
    const v = f.toLowerCase();
    return v.startsWith("el usuario") || v.startsWith("the user");
  });
  const system = features.filter((f) => {
    const v = f.toLowerCase();
    return !(v.startsWith("el usuario") || v.startsWith("the user"));
  });
  return { user, system };
}

function splitRequirements(requirements: string) {
  const sentences = requirements
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const excluded: string[] = [];
  const included: string[] = [];

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();
    if (
      lower.includes("no ") ||
      lower.includes("sin ") ||
      lower.includes("exclu") ||
      lower.includes("fuera del alcance") ||
      lower.includes("out of scope") ||
      lower.includes("not ")
    ) {
      excluded.push(sentence);
    } else {
      included.push(sentence);
    }
  }

  return { included, excluded };
}

function buildPlainText(spec: Spec): string {
  const lines: string[] = [];
  lines.push("=== TECHNICAL SPECIFICATION ===\n");
  lines.push("--- VISION ---");
  lines.push(spec.vision);
  lines.push("");
  lines.push("--- TARGET USERS ---");
  lines.push(spec.users);
  lines.push("");
  lines.push("--- FEATURES ---");
  spec.features.forEach((f, i) => lines.push(`${i + 1}. ${f}`));
  lines.push("");
  lines.push("--- USER FLOWS ---");
  spec.flows.forEach((flow, i) => {
    lines.push(`\nFlow ${i + 1}: ${flow.name}`);
    flow.steps.forEach((step, j) => lines.push(`  ${j + 1}. ${step}`));
    lines.push(`  Error: ${flow.error_path}`);
  });
  lines.push("");
  lines.push("--- ARCHITECTURE ---");
  lines.push(spec.architecture);
  lines.push("");
  lines.push("--- REQUIREMENTS ---");
  lines.push(spec.requirements);
  return lines.join("\n");
}

function CopyButton({ spec }: { spec: Spec }) {
  const [copied, setCopied] = useState(false);
  const { messages: t } = useI18n();

  async function handleCopy() {
    await navigator.clipboard.writeText(buildPlainText(spec));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] focus:outline-none transition-colors"
    >
      {copied ? (
        <>
          <svg className="h-4 w-4 text-[var(--good)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          {t.output.copied}
        </>
      ) : (
        <>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          {t.output.copy}
        </>
      )}
    </button>
  );
}

function ExportChip({
  label,
  onExport,
  exporting,
}: {
  label: string;
  onExport: () => void;
  exporting: boolean;
}) {
  return (
    <button
      onClick={onExport}
      disabled={exporting}
      className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-3 py-1 font-mono text-[11px] text-[var(--accent)] hover:bg-[var(--accent-border)] disabled:opacity-60 transition-colors"
    >
      {exporting ? "..." : label}
    </button>
  );
}

const TEXTAREA_CLASS =
  "w-full resize-none rounded-[10px] border border-[var(--border-2)] bg-[var(--surface)] px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition-colors";

export default function SpecOutput(props: SpecOutputProps) {
  // Remount on spec change so all backlog/edit state resets to its initial
  // values without calling setState synchronously inside an effect.
  // See https://react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes
  return <SpecOutputContent key={props.specId ?? "new-spec"} {...props} />;
}

function SpecOutputContent({ spec, specId, onReset, onSpecUpdated }: SpecOutputProps) {
  const [visible, setVisible] = useState(false);
  const [exportingMd, setExportingMd] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [backlog, setBacklog] = useState<Backlog | null>(null);
  const [backlogState, setBacklogState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [backlogError, setBacklogError] = useState<string | null>(null);
  const [backlogId, setBacklogId] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<SectionKey | null>(null);
  const [editDraft, setEditDraft] = useState<Spec | null>(null);
  const [isSavingSpec, setIsSavingSpec] = useState(false);
  const [specSaveError, setSpecSaveError] = useState<string | null>(null);
  const { messages: t } = useI18n();
  const backlogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!specId) return;
    getBacklogBySpecIdDB(specId)
      .then((entry) => {
        if (entry) {
          setBacklog(entry.backlog_json);
          setBacklogId(entry.id);
          setBacklogState("done");
        }
      })
      .catch(() => {});
  }, [specId]);

  useEffect(() => {
    if (backlogState === "loading" && backlogRef.current) {
      backlogRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [backlogState]);

  function startEdit(section: SectionKey) {
    setEditDraft({
      ...spec,
      features: [...spec.features],
      flows: spec.flows.map((f) => ({ ...f, steps: [...f.steps] })),
    });
    setEditingSection(section);
    setSpecSaveError(null);
  }

  function cancelEdit() {
    setEditingSection(null);
    setEditDraft(null);
    setSpecSaveError(null);
  }

  async function saveSection() {
    if (!editDraft || !specId) return;
    setIsSavingSpec(true);
    setSpecSaveError(null);
    try {
      const updated = await updateSpecDB(specId, editDraft);
      onSpecUpdated(updated.spec_json);
      setEditingSection(null);
      setEditDraft(null);
    } catch (err) {
      setSpecSaveError(err instanceof Error ? err.message : t.output.saving);
    } finally {
      setIsSavingSpec(false);
    }
  }

  async function handleGenerateBacklog() {
    setBacklogState("loading");
    setBacklogError(null);
    try {
      const response = await fetch("/api/generate-backlog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spec }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error((errData as { error?: string }).error ?? t.backlog.errorFailed);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
      }

      if (accumulated.includes(ERROR_MARKER)) {
        const msg = accumulated.split(ERROR_MARKER)[1]?.trim();
        throw new Error(msg || t.backlog.errorFailed);
      }

      const parsed: unknown = JSON.parse(accumulated.trim());
      if (!isValidBacklog(parsed)) {
        throw new Error(t.backlog.errorFailed);
      }

      setBacklog(parsed);

      if (specId) {
        const savedEntry = await saveBacklogDB(specId, parsed);
        setBacklogId(savedEntry.id);
      }

      setBacklogState("done");
    } catch (err) {
      setBacklogError(err instanceof Error ? err.message : t.backlog.errorFailed);
      setBacklogState("error");
    }
  }

  function handleExportMd() {
    setExportingMd(true);
    downloadMarkdown(spec);
    setTimeout(() => setExportingMd(false), 1500);
  }

  function handleExportPdf() {
    setExportingPdf(true);
    downloadPDF(spec);
    setTimeout(() => setExportingPdf(false), 1500);
  }

  const { user: userFeatures, system: systemFeatures } = groupFeatures(spec.features);
  const { included, excluded } = splitRequirements(spec.requirements);
  const canEdit = !!specId;

  return (
    <div
      className={`flex flex-col gap-5 transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 text-[var(--ink-3)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2 className="font-serif text-[26px] text-[var(--ink)]">{t.output.title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton spec={spec} />
          <ExportChip label=".md" onExport={handleExportMd} exporting={exportingMd} />
          <ExportChip label=".pdf" onExport={handleExportPdf} exporting={exportingPdf} />
          <ExportChip
            label={backlogState === "loading" ? t.backlog.generating : backlogState === "done" ? "Backlog ✓" : t.backlog.generateBtn}
            onExport={handleGenerateBacklog}
            exporting={backlogState === "loading"}
          />
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] focus:outline-none transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0a8 8 0 01-8 8 8 8 0 01-8-8 8 8 0 018-8 8 8 0 018 8z" />
            </svg>
            {t.output.newSpec}
          </button>
        </div>
      </div>

      {/* 1. Vision */}
      <section
        className="rounded-[18px] border border-[var(--accent-border)] p-6"
        style={{ background: "var(--accent-soft)" }}
      >
        <SpecSectionHeader
          index="01"
          label={t.output.vision}
          canEdit={canEdit}
          isEditing={editingSection === "vision"}
          isSaving={isSavingSpec}
          onEdit={() => startEdit("vision")}
          onSave={saveSection}
          onCancel={cancelEdit}
        />
        {editingSection === "vision" ? (
          <>
            <textarea
              rows={4}
              value={editDraft?.vision ?? ""}
              onChange={(e) => setEditDraft((prev) => prev ? { ...prev, vision: e.target.value } : null)}
              className={`${TEXTAREA_CLASS} font-serif text-[21px] leading-[1.5] text-[var(--ink)]`}
            />
            {specSaveError && <p className="mt-2 text-sm text-[var(--bad)]">{specSaveError}</p>}
          </>
        ) : (
          <p className="font-serif text-[21px] leading-[1.5] text-[var(--ink)]">
            {spec.vision}
          </p>
        )}
      </section>

      {/* 2. Target Users */}
      <section
        className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <SpecSectionHeader
          index="02"
          label={t.output.users}
          canEdit={canEdit}
          isEditing={editingSection === "users"}
          isSaving={isSavingSpec}
          onEdit={() => startEdit("users")}
          onSave={saveSection}
          onCancel={cancelEdit}
        />
        {editingSection === "users" ? (
          <>
            <textarea
              rows={4}
              value={editDraft?.users ?? ""}
              onChange={(e) => setEditDraft((prev) => prev ? { ...prev, users: e.target.value } : null)}
              className={`${TEXTAREA_CLASS} text-[var(--ink-2)] leading-[1.6]`}
            />
            {specSaveError && <p className="mt-2 text-sm text-[var(--bad)]">{specSaveError}</p>}
          </>
        ) : (
          <p className="text-[var(--ink-2)] leading-[1.6]">{spec.users}</p>
        )}
      </section>

      {/* 3. Features */}
      <section
        className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <SpecSectionHeader
          index="03"
          label={t.output.features}
          canEdit={canEdit}
          isEditing={editingSection === "features"}
          isSaving={isSavingSpec}
          onEdit={() => startEdit("features")}
          onSave={saveSection}
          onCancel={cancelEdit}
        />
        {editingSection === "features" ? (
          <>
            <FeaturesEditor
              features={editDraft!.features}
              onChange={(features) => setEditDraft((prev) => prev ? { ...prev, features } : null)}
            />
            {specSaveError && <p className="mt-2 text-sm text-[var(--bad)]">{specSaveError}</p>}
          </>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            {userFeatures.length > 0 && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)] mb-3">
                  {t.output.userCapabilities}
                </p>
                <ul className="flex flex-col gap-2">
                  {userFeatures.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {systemFeatures.length > 0 && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)] mb-3">
                  {t.output.systemBehaviors}
                </p>
                <ul className="flex flex-col gap-2">
                  {systemFeatures.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--border-2)]" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {userFeatures.length === 0 && systemFeatures.length === 0 && (
              <ul className="flex flex-col gap-2 col-span-2">
                {spec.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* 4. User Flows */}
      <section
        className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <SpecSectionHeader
          index="04"
          label={t.output.flows}
          canEdit={canEdit}
          isEditing={editingSection === "flows"}
          isSaving={isSavingSpec}
          onEdit={() => startEdit("flows")}
          onSave={saveSection}
          onCancel={cancelEdit}
        />
        {editingSection === "flows" ? (
          <>
            <FlowsEditor
              flows={editDraft!.flows}
              onChange={(flows) => setEditDraft((prev) => prev ? { ...prev, flows } : null)}
            />
            {specSaveError && <p className="mt-2 text-sm text-[var(--bad)]">{specSaveError}</p>}
          </>
        ) : (
          <div className="flex flex-col gap-4">
            {spec.flows.map((flow, i) => (
              <div
                key={i}
                className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-3)] p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)] flex-shrink-0">
                    {i + 1}
                  </span>
                  <p className="font-semibold text-[var(--ink)] text-sm">{flow.name}</p>
                  <span className="ml-auto text-xs font-medium rounded-full bg-[var(--good-soft)] text-[var(--good)] px-2.5 py-0.5">
                    {t.output.happyPath}
                  </span>
                </div>
                <ol className="mb-3 flex flex-col gap-1.5 pl-2">
                  {flow.steps.map((step, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                      <span className="flex-shrink-0 flex h-5 w-5 items-center justify-center rounded-[6px] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]">
                        {j + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
                <div className="flex items-start gap-2 rounded-[10px] bg-[var(--bad-soft)] border border-[var(--bad)] border-opacity-30 px-3 py-2">
                  <span className="text-xs font-mono font-medium text-[var(--bad)] flex-shrink-0 mt-0.5">
                    {t.output.errorPath}
                  </span>
                  <p className="text-sm text-[var(--bad)]">{flow.error_path}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Architecture */}
      <section
        className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <SpecSectionHeader
          index="05"
          label={t.output.architecture}
          canEdit={canEdit}
          isEditing={editingSection === "architecture"}
          isSaving={isSavingSpec}
          onEdit={() => startEdit("architecture")}
          onSave={saveSection}
          onCancel={cancelEdit}
        />
        {editingSection === "architecture" ? (
          <>
            <textarea
              rows={5}
              value={editDraft?.architecture ?? ""}
              onChange={(e) => setEditDraft((prev) => prev ? { ...prev, architecture: e.target.value } : null)}
              className={`${TEXTAREA_CLASS} text-[var(--ink-2)] leading-[1.6]`}
            />
            {specSaveError && <p className="mt-2 text-sm text-[var(--bad)]">{specSaveError}</p>}
          </>
        ) : (
          <p className="text-[var(--ink-2)] leading-[1.6]">{spec.architecture}</p>
        )}
      </section>

      {/* 6. Requirements */}
      <section
        className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <SpecSectionHeader
          index="06"
          label={t.output.requirements}
          canEdit={canEdit}
          isEditing={editingSection === "requirements"}
          isSaving={isSavingSpec}
          onEdit={() => startEdit("requirements")}
          onSave={saveSection}
          onCancel={cancelEdit}
        />
        {editingSection === "requirements" ? (
          <>
            <textarea
              rows={5}
              value={editDraft?.requirements ?? ""}
              onChange={(e) => setEditDraft((prev) => prev ? { ...prev, requirements: e.target.value } : null)}
              className={`${TEXTAREA_CLASS} text-[var(--ink-2)] leading-[1.6]`}
            />
            {specSaveError && <p className="mt-2 text-sm text-[var(--bad)]">{specSaveError}</p>}
          </>
        ) : (
          <>
            {included.length === 0 && excluded.length === 0 ? (
              <p className="text-[var(--ink-2)] leading-[1.6]">{spec.requirements}</p>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                {included.length > 0 && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--good)] mb-3">
                      {t.output.included}
                    </p>
                    <ul className="flex flex-col gap-2">
                      {included.map((req, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                          <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--good)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {excluded.length > 0 && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--bad)] mb-3">
                      {t.output.outOfScope}
                    </p>
                    <ul className="flex flex-col gap-2">
                      {excluded.map((req, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink-2)]">
                          <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--bad)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* 7. Backlog */}
      <div ref={backlogRef}>
        {backlogState === "loading" && (
          <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6" style={{ boxShadow: "var(--shadow-sm)" }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="font-mono text-[11px] text-[var(--accent)]">07</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
                {t.backlog.title}
              </span>
            </div>
            <div className="flex items-center gap-2.5 mb-6">
              <svg
                className="h-4 w-4 flex-shrink-0 animate-spin text-[var(--accent)]"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <p className="text-sm font-medium text-[var(--ink)]">{t.backlog.generatingSubtitle ?? t.backlog.generating}</p>
            </div>
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-3)] h-14 animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {backlogState === "error" && backlogError && (
          <div className="rounded-[18px] border border-[var(--border)] bg-[var(--bad-soft)] p-5 flex items-center gap-3">
            <svg className="h-5 w-5 flex-shrink-0 text-[var(--bad)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-[var(--bad)]">{backlogError}</p>
          </div>
        )}

        {backlogState === "done" && backlog && (
          <BacklogOutput
            backlog={backlog}
            backlogId={backlogId}
            onBacklogUpdated={(updated) => setBacklog(updated)}
          />
        )}
      </div>
    </div>
  );
}

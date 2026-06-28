"use client";

import { useI18n } from "@/components/i18n/I18nProvider";

interface SpecSectionHeaderProps {
  index: string;
  label: string;
  canEdit: boolean;
  isEditing: boolean;
  isSaving: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
}

export default function SpecSectionHeader({
  index,
  label,
  canEdit,
  isEditing,
  isSaving,
  onEdit,
  onSave,
  onCancel,
}: SpecSectionHeaderProps) {
  const { messages: t } = useI18n();

  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] text-[var(--accent)]">{index}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
          {label}
        </span>
      </div>

      {canEdit && !isEditing && (
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--ink-3)] hover:text-[var(--accent)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition-colors"
          title={t.output.edit}
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
          {t.output.edit}
        </button>
      )}

      {isEditing && (
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink-2)] hover:bg-[var(--surface-2)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {t.output.cancel}
          </button>
          <button
            onClick={onSave}
            disabled={isSaving}
            className="rounded-[8px] bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
          >
            {isSaving ? t.output.saving : t.output.save}
          </button>
        </div>
      )}
    </div>
  );
}

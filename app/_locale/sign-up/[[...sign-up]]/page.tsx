"use client";

import { useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n/I18nProvider";
import { DEFAULT_LOCALE, isValidLocale, type AppLocale } from "@/lib/i18n/config";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import ThemeToggle from "@/components/ThemeToggle";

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

function InputField({
  id,
  type,
  label,
  hint,
  value,
  onChange,
  placeholder,
  disabled,
  required,
  icon,
}: {
  id: string;
  type: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  disabled: boolean;
  required?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-[var(--ink)]">
          {label}
        </label>
        {hint && <span className="text-xs text-[var(--ink-3)]">{hint}</span>}
      </div>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none text-sm">
            {icon}
          </span>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`w-full rounded-[10px] border border-[var(--border-2)] bg-[var(--bg)] py-3 text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${icon ? "pl-9 pr-4" : "px-4"}`}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-soft)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = ""; }}
        />
      </div>
    </div>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const params = useParams<{ locale?: string }>();
  const { locale: contextLocale, messages: t } = useI18n();

  const locale = useMemo<AppLocale>(() => {
    const value = params?.locale;
    return value && isValidLocale(value) ? value : contextLocale || DEFAULT_LOCALE;
  }, [params?.locale, contextLocale]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== passwordConfirm) {
      setError(t.auth.passwordsDoNotMatch);
      setLoading(false);
      return;
    }

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: signUpError } = await supabase.auth.signUp({ email, password });

      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/${locale}/sign-in`);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.genericError);
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        <header className="border-b border-[var(--border)]">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between px-12 py-[22px]">
            <Wordmark />
            <div className="flex items-center gap-3">
              <LanguageSelector />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <div className="flex flex-1 items-center justify-center px-4 py-12">
          <div
            className="w-full max-w-[432px] rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center"
            style={{ boxShadow: "var(--shadow-md)" }}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-[var(--good-soft)] border border-[var(--good)]">
              <svg className="h-6 w-6 text-[var(--good)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="font-serif text-[28px] text-[var(--ink)] mb-2">{t.auth.accountCreated}</h1>
            <p className="text-sm text-[var(--ink-2)]">{t.auth.accountCreatedDesc}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      <header className="border-b border-[var(--border)]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-12 py-[22px]">
          <Wordmark />
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[432px]">
          <div
            className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-8"
            style={{ boxShadow: "var(--shadow-md)" }}
          >
            <div className="mb-7">
              <div className="inline-flex items-center rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-3 py-1 mb-4">
                <span className="font-mono text-[11px] text-[var(--accent)] tracking-[0.08em]">
                  {t.auth.freeForever}
                </span>
              </div>
              <h1 className="font-serif text-[38px] leading-[1.1] text-[var(--ink)] mb-2">
                {t.auth.createAccount}
              </h1>
              <p className="text-sm text-[var(--ink-2)]">{t.auth.joinMessage}</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <InputField
                id="email"
                type="email"
                label={t.auth.email}
                value={email}
                onChange={setEmail}
                placeholder={t.auth.emailPlaceholder}
                required
                disabled={loading}
                icon="✉"
              />

              <InputField
                id="password"
                type="password"
                label={t.auth.password}
                hint={t.auth.passwordHint}
                value={password}
                onChange={setPassword}
                placeholder={t.auth.passwordPlaceholder}
                required
                disabled={loading}
              />

              <InputField
                id="password_confirm"
                type="password"
                label={t.auth.confirmPassword}
                value={passwordConfirm}
                onChange={setPasswordConfirm}
                placeholder={t.auth.confirmPasswordPlaceholder}
                required
                disabled={loading}
              />

              {error && (
                <div className="rounded-[10px] border border-[var(--bad)] bg-[var(--bad-soft)] px-4 py-3 text-sm text-[var(--bad)]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !email || !password || !passwordConfirm}
                className="w-full rounded-[10px] bg-[var(--accent)] px-4 py-3 text-base font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-2)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? t.auth.creatingAccount : t.auth.createAccount}
              </button>
            </form>

            <div className="mt-6 border-t border-[var(--border)] pt-5">
              <p className="text-center text-sm text-[var(--ink-2)]">
                {t.auth.haveAccount}{" "}
                <Link
                  href={`/${locale}/sign-in`}
                  className="font-semibold text-[var(--accent)] hover:text-[var(--accent-2)] transition-colors"
                >
                  {t.auth.signIn}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import ThemeToggle from "@/components/ThemeToggle";
import { useI18n } from "@/components/i18n/I18nProvider";
import { DEFAULT_LOCALE, isValidLocale, type AppLocale } from "@/lib/i18n/config";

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
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  disabled: boolean;
  required?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-[var(--ink)] mb-1.5">
        {label}
      </label>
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

export default function SignInPage() {
  const router = useRouter();
  const params = useParams<{ locale?: string }>();
  const searchParams = useSearchParams();
  const { locale: contextLocale, messages: t } = useI18n();

  const locale = useMemo<AppLocale>(() => {
    const value = params?.locale;
    return value && isValidLocale(value) ? value : contextLocale || DEFAULT_LOCALE;
  }, [params?.locale, contextLocale]);

  const redirectTo = searchParams.get("redirectTo") || `/${locale}/generator`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      router.push(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.genericError);
      setLoading(false);
    }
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
              <h1 className="font-serif text-[38px] leading-[1.1] text-[var(--ink)] mb-2">
                {t.auth.welcomeBack}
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
                value={password}
                onChange={setPassword}
                placeholder={t.auth.passwordPlaceholder}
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
                disabled={loading || !email || !password}
                className="w-full rounded-[10px] bg-[var(--accent)] px-4 py-3 text-base font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-2)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? t.auth.signingIn : t.auth.signIn}
              </button>
            </form>

            <div className="mt-6 border-t border-[var(--border)] pt-5">
              <p className="text-center text-sm text-[var(--ink-2)]">
                {t.auth.noAccount}{" "}
                <Link
                  href={`/${locale}/sign-up`}
                  className="font-semibold text-[var(--accent)] hover:text-[var(--accent-2)] transition-colors"
                >
                  {t.auth.signUp}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

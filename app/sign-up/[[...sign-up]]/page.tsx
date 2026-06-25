"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n/I18nProvider";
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

export default function SignUpPage() {
  const router = useRouter();
  const { messages: t } = useI18n();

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
      setTimeout(() => router.push("/sign-in"), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.genericError);
      setLoading(false);
    }
  }

  const header = (
    <header className="border-b border-[var(--border)]">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-12 py-[22px]">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );

  if (success) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        {header}
        <div className="flex flex-1 items-center justify-center px-4 py-12">
          <div
            className="w-full max-w-[432px] rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center"
            style={{ boxShadow: "var(--shadow-md)" }}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-[var(--good-soft)] border border-[var(--good)]">
              <svg className="h-6 w-6 text-[var(--good)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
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
      {header}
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
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[var(--ink)] mb-1.5">{t.auth.email}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none text-sm">✉</span>
                  <input
                    id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder} required disabled={loading}
                    className="w-full rounded-[10px] border border-[var(--border-2)] bg-[var(--bg)] pl-9 pr-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-soft)"; }}
                    onBlur={(e) => { e.currentTarget.style.boxShadow = ""; }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label htmlFor="password" className="text-sm font-medium text-[var(--ink)]">{t.auth.password}</label>
                  <span className="text-xs text-[var(--ink-3)]">{t.auth.passwordHint}</span>
                </div>
                <input
                  id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder} required disabled={loading}
                  className="w-full rounded-[10px] border border-[var(--border-2)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-soft)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = ""; }}
                />
              </div>

              <div>
                <label htmlFor="password_confirm" className="block text-sm font-medium text-[var(--ink)] mb-1.5">{t.auth.confirmPassword}</label>
                <input
                  id="password_confirm" type="password" value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)}
                  placeholder={t.auth.confirmPasswordPlaceholder} required disabled={loading}
                  className="w-full rounded-[10px] border border-[var(--border-2)] bg-[var(--bg)] px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-soft)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = ""; }}
                />
              </div>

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
                <Link href="/sign-in" className="font-semibold text-[var(--accent)] hover:text-[var(--accent-2)] transition-colors">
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

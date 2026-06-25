"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import { useI18n } from "@/components/i18n/I18nProvider";
import { DEFAULT_LOCALE, isValidLocale, type AppLocale } from "@/lib/i18n/config";

function IconDoc() {
  return (
    <svg
      className="h-6 w-6 text-white"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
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
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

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
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50 px-4">
      <div className="absolute right-4 top-4 z-10">
        <LanguageSelector locale={locale} />
      </div>

      <div
        className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-200/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-indigo-200/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-white/60 bg-white/80 backdrop-blur-md p-8 shadow-xl shadow-indigo-100/20">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-200/50">
              <IconDoc />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{t.auth.signIn}</h1>
            <p className="mt-1 text-sm text-gray-500">{t.auth.welcomeBack}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                {t.auth.email}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 bg-white/70 px-4 py-3 text-gray-900 placeholder:text-gray-400 shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-300 disabled:bg-gray-50 disabled:text-gray-400 transition"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                {t.auth.password}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 bg-white/70 px-4 py-3 text-gray-900 placeholder:text-gray-400 shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-300 disabled:bg-gray-50 disabled:text-gray-400 transition"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-200/50 hover:from-indigo-700 hover:to-violet-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? t.auth.signingIn : t.auth.signIn}
            </button>
          </form>

          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="text-center text-sm text-gray-500">
              {t.auth.noAccount}{" "}
              <Link
                href={`/${locale}/sign-up`}
                className="font-semibold text-indigo-600 hover:text-violet-600 transition-colors"
              >
                {t.auth.signUp}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

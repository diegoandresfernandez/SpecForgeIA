"use client";

import { useTransition } from "react";
import {
  LOCALE_COOKIE_NAME,
  SUPPORTED_LOCALES,
  type AppLocale,
} from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function LanguageSelector() {
  const { locale } = useI18n();
  const [isPending, startTransition] = useTransition();
  const messages = getMessages(locale);

  function handleChange(value: string) {
    const nextLocale = value as AppLocale;
    if (nextLocale === locale) return;

    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;

    fetch("/api/user-locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: nextLocale }),
    }).catch(() => undefined);

    startTransition(() => {
      window.location.reload();
    });
  }

  return (
    <select
      value={locale}
      onChange={(e) => handleChange(e.target.value)}
      disabled={isPending}
      className="rounded-full border border-[var(--border-2)] bg-[var(--surface)] px-3 py-1 font-mono text-xs font-medium text-[var(--ink-2)] focus:outline-none focus:border-[var(--accent)] hover:border-[var(--ink-3)] disabled:opacity-60 transition-colors cursor-pointer"
      aria-label={messages.languageLabel}
    >
      {SUPPORTED_LOCALES.map((item) => (
        <option key={item} value={item}>
          {item.toUpperCase()}
        </option>
      ))}
    </select>
  );
}

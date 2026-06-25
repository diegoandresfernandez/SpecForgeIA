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
    <label className="inline-flex items-center gap-2 text-sm text-gray-600">
      <span className="hidden sm:inline">{messages.languageLabel}</span>
      <select
        value={locale}
        onChange={(e) => handleChange(e.target.value)}
        disabled={isPending}
        className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-sm font-medium text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/60"
        aria-label={messages.languageLabel}
      >
        {SUPPORTED_LOCALES.map((item) => {
          const localeMessages = getMessages(item);
          return (
            <option key={item} value={item}>
              {localeMessages.languageName}
            </option>
          );
        })}
      </select>
    </label>
  );
}

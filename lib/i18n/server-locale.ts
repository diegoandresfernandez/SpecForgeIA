import { cookies, headers } from "next/headers";
import {
  LOCALE_COOKIE_NAME,
  normalizeLocale,
  resolveLocaleFromAcceptLanguage,
  type AppLocale,
} from "@/lib/i18n/config";

export async function getServerLocale(): Promise<AppLocale> {
  const cookieStore = await cookies();
  const localeFromCookie = cookieStore.get(LOCALE_COOKIE_NAME)?.value;

  if (localeFromCookie) {
    return normalizeLocale(localeFromCookie);
  }

  const headerStore = await headers();
  return resolveLocaleFromAcceptLanguage(headerStore.get("accept-language"));
}

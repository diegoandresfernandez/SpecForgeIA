import { notFound } from "next/navigation";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { getMessages } from "@/lib/i18n/messages";
import {
  isValidLocale,
  SUPPORTED_LOCALES,
  type AppLocale,
} from "@/lib/i18n/config";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const messages = getMessages(locale as AppLocale);

  return <I18nProvider locale={locale as AppLocale} messages={messages}>{children}</I18nProvider>;
}

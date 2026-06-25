import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getMessages } from "@/lib/i18n/messages";
import { isValidLocale, type AppLocale } from "@/lib/i18n/config";
import LanguageSelector from "@/components/i18n/LanguageSelector";

interface LocalizedHomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function LocalizedHomePage({ params }: LocalizedHomePageProps) {
  const { locale: rawLocale } = await params;
  const locale = (isValidLocale(rawLocale) ? rawLocale : "en") as AppLocale;
  const t = getMessages(locale);

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(`/${locale}/generator`);
  }

  const benefits = [
    {
      icon: "⚡",
      title: t.landing.benefit1Title,
      description: t.landing.benefit1Desc,
    },
    {
      icon: "🏗️",
      title: t.landing.benefit2Title,
      description: t.landing.benefit2Desc,
    },
    {
      icon: "🔒",
      title: t.landing.benefit3Title,
      description: t.landing.benefit3Desc,
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50 flex flex-col items-center justify-center px-4">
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

      <div className="relative mx-auto max-w-2xl w-full text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 backdrop-blur-sm px-4 py-1.5 text-sm font-medium text-indigo-700 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-indigo-500" />
          {t.landing.badge}
        </div>

        <h1 className="mb-4 text-5xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
          {t.landing.title}
        </h1>
        <p className="mb-12 text-xl text-gray-500">{t.landing.subtitle}</p>

        <div className="mb-12 grid gap-4 sm:grid-cols-3">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="rounded-2xl border border-white/60 bg-white/80 backdrop-blur-sm p-6 shadow-sm text-left"
            >
              <div className="mb-3 text-2xl">{b.icon}</div>
              <h3 className="mb-1 font-semibold text-gray-900">{b.title}</h3>
              <p className="text-sm text-gray-500">{b.description}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-4 justify-center">
          <Link
            href={`/${locale}/sign-in`}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-200/50 hover:from-indigo-700 hover:to-violet-700 transition-all duration-200"
          >
            {t.landing.ctaSignIn}
          </Link>
          <Link
            href={`/${locale}/sign-up`}
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm px-8 py-3 text-base font-semibold text-gray-700 shadow-sm hover:bg-white transition-all duration-200"
          >
            {t.landing.ctaSignUp}
          </Link>
        </div>
      </div>
    </div>
  );
}

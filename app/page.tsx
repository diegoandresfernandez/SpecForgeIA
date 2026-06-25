import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getMessages } from "@/lib/i18n/messages";
import {
  LOCALE_COOKIE_NAME,
  normalizeLocale,
  type AppLocale,
} from "@/lib/i18n/config";
import LanguageSelector from "@/components/i18n/LanguageSelector";

export default async function HomePage() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(
    cookieStore.get(LOCALE_COOKIE_NAME)?.value,
  ) as AppLocale;
  const t = getMessages(locale);
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/generator");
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
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="absolute right-4 top-4 z-10">
        <Suspense>
          <LanguageSelector />
        </Suspense>
      </div>

      <div className="mx-auto max-w-2xl w-full text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-1.5 text-sm font-medium text-indigo-700 shadow-sm">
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
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm text-left"
            >
              <div className="mb-3 text-2xl">{b.icon}</div>
              <h3 className="mb-1 font-semibold text-gray-900">{b.title}</h3>
              <p className="text-sm text-gray-500">{b.description}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-4 justify-center">
          <Link
            href="/sign-in"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition"
          >
            {t.landing.ctaSignIn}
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-8 py-3 text-base font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition"
          >
            {t.landing.ctaSignUp}
          </Link>
        </div>
      </div>
    </div>
  );
}

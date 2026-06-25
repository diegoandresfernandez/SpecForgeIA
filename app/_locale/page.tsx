import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getMessages } from "@/lib/i18n/messages";
import { isValidLocale, type AppLocale } from "@/lib/i18n/config";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import ThemeToggle from "@/components/ThemeToggle";

interface LocalizedHomePageProps {
  params: Promise<{ locale: string }>;
}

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

export default async function LocalizedHomePage({ params }: LocalizedHomePageProps) {
  const { locale: rawLocale } = await params;
  const locale = (isValidLocale(rawLocale) ? rawLocale : "en") as AppLocale;
  const t = getMessages(locale);

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect(`/${locale}/generator`);

  const benefits = [
    { number: "1", title: t.landing.benefit1Title, description: t.landing.benefit1Desc },
    { number: "2", title: t.landing.benefit2Title, description: t.landing.benefit2Desc },
    { number: "3", title: t.landing.benefit3Title, description: t.landing.benefit3Desc },
  ];

  const previewSections = [
    { idx: "01", label: locale === "es" ? "VISIÓN" : "VISION" },
    { idx: "02", label: locale === "es" ? "USUARIOS" : "USERS" },
    { idx: "03", label: locale === "es" ? "FUNCIONALIDADES" : "FEATURES" },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      {/* Nav */}
      <header className="border-b border-[var(--border)]">
        <nav className="mx-auto flex max-w-[1280px] items-center justify-between px-12 py-[22px]">
          <Wordmark />
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <ThemeToggle />
            <Link
              href={`/${locale}/sign-in`}
              className="text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink)] transition-colors px-2"
            >
              {t.landing.ctaSignIn}
            </Link>
            <Link
              href={`/${locale}/sign-up`}
              className="rounded-[10px] bg-[var(--ink-btn)] px-4 py-2 text-sm font-semibold text-[var(--ink-btn-ink)] hover:opacity-90 transition-opacity"
            >
              {t.landing.ctaSignUp}
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto w-full max-w-[1280px] px-12 py-[72px]">
        <div className="grid grid-cols-2 gap-[60px] items-center">
          {/* Left: copy */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-3 py-1.5 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent)]">
                {t.landing.badge}
              </span>
            </div>

            <h1 className="font-serif text-[56px] leading-[1.04] tracking-[-0.015em] text-[var(--ink)] mb-5">
              {t.landing.h1Before}{" "}
              <em className="italic text-[var(--accent)]">{t.landing.h1Accent}</em>
              {t.landing.h1After ? <> {t.landing.h1After}</> : null}
            </h1>

            <p className="text-[18px] leading-[1.6] text-[var(--ink-2)] max-w-[440px] mb-8">
              {t.landing.subtitle}
            </p>

            <div className="flex items-center gap-3 mb-5">
              <Link
                href={`/${locale}/sign-up`}
                className="rounded-[10px] bg-[var(--accent)] px-6 py-3 text-base font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-2)] transition-colors"
                style={{ boxShadow: "0 4px 12px rgba(176,84,46,.25)" }}
              >
                {t.landing.ctaSignUp}
              </Link>
              <Link
                href={`/${locale}/sign-in`}
                className="rounded-[10px] border border-[var(--border-2)] px-6 py-3 text-base font-semibold text-[var(--ink)] hover:bg-[var(--surface)] transition-colors"
              >
                {t.landing.ctaSignIn}
              </Link>
            </div>

            <p className="font-mono text-[13px] text-[var(--ink-3)]">
              {t.landing.ctaHint}
            </p>
          </div>

          {/* Right: spec preview card */}
          <div
            className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6"
            style={{ boxShadow: "var(--shadow-md)" }}
          >
            <div className="flex items-center gap-2 pb-4 mb-4 border-b border-[var(--border)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              <span className="text-sm font-medium text-[var(--ink)]">
                {t.output.title}
              </span>
              <span className="ml-auto font-mono text-[11px] bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)] px-2 py-0.5 rounded-full">
                .md
              </span>
            </div>

            <div className="flex flex-col gap-4">
              {previewSections.map((row) => (
                <div key={row.idx} className="flex items-center gap-3">
                  <span className="font-mono text-[11px] text-[var(--accent)] w-6 flex-shrink-0">
                    {row.idx}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-3)] w-28 flex-shrink-0">
                    {row.label}
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-[var(--surface-2)]" />
                </div>
              ))}
              <div className="flex items-center gap-3 pl-9">
                <div className="w-3/4 h-2.5 rounded-full bg-[var(--surface-2)]" />
              </div>
              <div className="flex items-center gap-3 pl-9">
                <div className="w-1/2 h-2.5 rounded-full bg-[var(--surface-2)]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto w-full max-w-[1280px] px-12 pb-[80px]">
        <div className="grid grid-cols-3 gap-5">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6"
              style={{ boxShadow: "var(--shadow-sm)" }}
            >
              <span className="font-serif italic text-[var(--accent)] text-[42px] leading-none block mb-4">
                {b.number}
              </span>
              <h3 className="text-[17px] font-semibold text-[var(--ink)] mb-1.5">{b.title}</h3>
              <p className="text-[14px] text-[var(--ink-2)] leading-[1.5]">{b.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

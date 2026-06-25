import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  isValidLocale,
  LOCALE_COOKIE_NAME,
  type AppLocale,
} from "@/lib/i18n/config";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const locale = body?.locale;

    if (!locale || typeof locale !== "string" || !isValidLocale(locale)) {
      return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(LOCALE_COOKIE_NAME, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const metadata = user.user_metadata ?? {};
      await supabase.auth.updateUser({
        data: { ...metadata, locale: locale as AppLocale },
      });
    }

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

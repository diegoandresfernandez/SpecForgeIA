import { describe, it, expect } from "vitest";
import {
  isValidLocale,
  normalizeLocale,
  extractLocaleFromPath,
  stripLocalePrefix,
  withLocalePrefix,
  resolveLocaleFromAcceptLanguage,
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
} from "@/lib/i18n/config";

describe("isValidLocale", () => {
  it("returns true for each supported locale", () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect(isValidLocale(locale)).toBe(true);
    }
  });

  it("returns false for an unsupported locale", () => {
    expect(isValidLocale("fr")).toBe(false);
  });

  it("returns false for an empty string", () => {
    expect(isValidLocale("")).toBe(false);
  });
});

describe("normalizeLocale", () => {
  it("returns 'en' for the en locale", () => {
    expect(normalizeLocale("en")).toBe("en");
  });

  it("returns 'es' for the es locale", () => {
    expect(normalizeLocale("es")).toBe("es");
  });

  it("falls back to DEFAULT_LOCALE for unsupported locales", () => {
    expect(normalizeLocale("fr")).toBe(DEFAULT_LOCALE);
  });

  it("falls back to DEFAULT_LOCALE for undefined", () => {
    expect(normalizeLocale(undefined)).toBe(DEFAULT_LOCALE);
  });

  it("falls back to DEFAULT_LOCALE for null", () => {
    expect(normalizeLocale(null)).toBe(DEFAULT_LOCALE);
  });

  it("normalises a region subtag like 'en-US' to 'en'", () => {
    expect(normalizeLocale("en-US")).toBe("en");
  });

  it("normalises 'es-MX' to 'es'", () => {
    expect(normalizeLocale("es-MX")).toBe("es");
  });
});

describe("resolveLocaleFromAcceptLanguage", () => {
  it("returns DEFAULT_LOCALE when header is null", () => {
    expect(resolveLocaleFromAcceptLanguage(null)).toBe(DEFAULT_LOCALE);
  });

  it("picks the first supported locale from the header", () => {
    expect(resolveLocaleFromAcceptLanguage("es,en-US;q=0.9")).toBe("es");
  });

  it("skips unsupported locales and returns the first match", () => {
    expect(resolveLocaleFromAcceptLanguage("fr,de,en;q=0.8")).toBe("en");
  });

  it("returns DEFAULT_LOCALE when no supported locale is found", () => {
    expect(resolveLocaleFromAcceptLanguage("fr,de")).toBe(DEFAULT_LOCALE);
  });

  it("handles a single locale without q-value", () => {
    expect(resolveLocaleFromAcceptLanguage("es")).toBe("es");
  });
});

describe("extractLocaleFromPath", () => {
  it("returns the locale from a path that starts with a valid locale", () => {
    expect(extractLocaleFromPath("/en/generator")).toBe("en");
    expect(extractLocaleFromPath("/es/page")).toBe("es");
  });

  it("returns null when the first segment is not a valid locale", () => {
    expect(extractLocaleFromPath("/fr/generator")).toBeNull();
  });

  it("returns null for the root path", () => {
    expect(extractLocaleFromPath("/")).toBeNull();
  });

  it("returns null for an empty string", () => {
    expect(extractLocaleFromPath("")).toBeNull();
  });
});

describe("stripLocalePrefix", () => {
  it("removes a valid locale prefix from a path", () => {
    expect(stripLocalePrefix("/en/generator")).toBe("/generator");
    expect(stripLocalePrefix("/es/page")).toBe("/page");
  });

  it("returns path unchanged when there is no locale prefix", () => {
    expect(stripLocalePrefix("/generator")).toBe("/generator");
  });

  it("returns '/' when stripping the locale leaves no path", () => {
    expect(stripLocalePrefix("/en")).toBe("/");
    expect(stripLocalePrefix("/es")).toBe("/");
  });
});

describe("withLocalePrefix", () => {
  it("prepends the locale to a path", () => {
    expect(withLocalePrefix("/generator", "es")).toBe("/es/generator");
  });

  it("returns /locale for the root path", () => {
    expect(withLocalePrefix("/", "en")).toBe("/en");
  });

  it("adds a leading slash when the path has none", () => {
    expect(withLocalePrefix("page", "es")).toBe("/es/page");
  });

  it("does not double-add the locale if already present", () => {
    // stripLocalePrefix removes /en first, then prepends /es
    expect(withLocalePrefix("/en/page", "es")).toBe("/es/page");
  });
});

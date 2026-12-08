export const locales = ["en", "zh"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const localeCookie = "jea_locale";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Value for <html lang>. */
export const htmlLang: Record<Locale, string> = { en: "en", zh: "zh-Hans" };

/** Locale used by Intl for numbers, currency and dates (Malaysia first). */
export const intlLocale: Record<Locale, string> = { en: "en-MY", zh: "zh-Hans-MY" };

/** Label shown in the language switcher. */
export const localeLabel: Record<Locale, string> = { en: "EN", zh: "中文" };

/** Swap the locale segment of a path: /en/features -> /zh/features. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (parts.length > 1 && isLocale(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  const out = parts.join("/");
  return out.endsWith("/") && out.length > 1 ? out.slice(0, -1) : out;
}

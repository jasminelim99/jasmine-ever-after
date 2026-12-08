import { intlLocale, type Locale } from "@/i18n/config";

/** Default platform currency. Kept as data so other markets can be added later. */
export const DEFAULT_CURRENCY = "MYR";

export function formatMoney(
  amount: number,
  locale: Locale,
  currency: string = DEFAULT_CURRENCY,
  options: { compact?: boolean } = {},
): string {
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: options.compact ? 1 : 0,
    notation: options.compact ? "compact" : "standard",
  }).format(amount);
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Whole days from `from` until `to`, counted on calendar dates (never negative). */
export function daysUntil(to: Date, from: Date = new Date()): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function percent(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((part / whole) * 100)));
}

/** "19 Dec" / "12月19日" */
export function formatShortDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], { day: "numeric", month: "short" }).format(date);
}

/** "Sat, 19 Dec 2026" / "2026年12月19日周六" */
export function formatMediumDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(date);
}

/** "June 2027" / "2027年6月" */
export function formatMonthYear(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], { month: "long", year: "numeric" }).format(date);
}

/** The symbol shown before amount fields, e.g. "RM" for MYR. */
export function currencySymbol(locale: Locale, currency: string = DEFAULT_CURRENCY): string {
  const parts = new Intl.NumberFormat(intlLocale[locale], { style: "currency", currency, currencyDisplay: "narrowSymbol" }).formatToParts(0);
  return parts.find((p) => p.type === "currency")?.value ?? currency;
}

/** "Jun" / "6月" */
export function formatMonthShort(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], { month: "short" }).format(date);
}

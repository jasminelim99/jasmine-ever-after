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

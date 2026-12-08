import type { Locale } from "./config";

/** Builds a link inside the current language: href("zh", "/features#budget") -> "/zh/features#budget". */
export function href(locale: Locale, path = ""): string {
  if (!path || path === "/") return `/${locale}`;
  if (path.startsWith("#")) return `/${locale}${path}`;
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

export const featureIds = ["dashboard", "budget", "guests", "checklist", "vendors", "assistant"] as const;
export type FeatureId = (typeof featureIds)[number];

import type { Locale } from "./config";

/** Builds a link inside the current language: href("zh", "/features#budget") -> "/zh/features#budget". */
export function href(locale: Locale, path = ""): string {
  if (!path || path === "/") return `/${locale}`;
  if (path.startsWith("#")) return `/${locale}${path}`;
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

export const featureIds = ["dashboard", "budget", "guests", "checklist", "vendors", "seating", "assistant"] as const;

/** Where each planning tool lives inside the planner. */
export const planPath: Record<FeatureId, string> = {
  dashboard: "/plan",
  budget: "/plan/budget",
  guests: "/plan/guests",
  checklist: "/plan/checklist",
  vendors: "/plan/vendors",
  seating: "/plan/seating",
  assistant: "/plan/assistant",
};
export type FeatureId = (typeof featureIds)[number];

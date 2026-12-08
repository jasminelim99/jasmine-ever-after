"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export type PlannerText = Pick<Dictionary, "app" | "features" | "brand" | "nav">;

const Ctx = createContext<{ locale: Locale; t: PlannerText } | null>(null);

export function PlannerProvider({ locale, t, children }: { locale: Locale; t: PlannerText; children: ReactNode }) {
  return <Ctx.Provider value={{ locale, t }}>{children}</Ctx.Provider>;
}

export function usePlanner() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePlanner must be used inside PlannerProvider");
  return v;
}

/** Fills {placeholders} in a translated string. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));
}

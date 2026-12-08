import type { Locale } from "@/i18n/config";

export type ChatMessage = { role: "user" | "assistant"; text: string; lang: Locale };

/** Facts from the couple's own plan that an answer may use. Never sent anywhere in demo mode. */
export type PlanContext = {
  attending: number;
  totalBudget: number | null;
  currency: string;
  daysToGo: number | null;
};

/**
 * Every assistant (demo today; the AI Flow backend once its endpoint and key are provided)
 * answers through this one interface, so the chat screen never changes.
 */
export interface AssistantProvider {
  readonly mode: "demo" | "live";
  reply(history: ChatMessage[], context: PlanContext, uiLocale: Locale): Promise<ChatMessage>;
}

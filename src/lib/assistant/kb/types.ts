/** Languages the assistant answers in. Simplified Chinese and English are required; Malay is optional per entry. */
export const replyLangs = ["en", "zh", "ms"] as const;
export type ReplyLang = (typeof replyLangs)[number];
export type Text = { en: string; zh: string; ms: string };

export type Category = { id: string; name: Text; sort: number; enabled: boolean };

export type Entry = {
  id: string;
  categoryId: string;
  sort: number;
  enabled: boolean;
  /** Offer the Wedding Planning Enquiry Form under this answer. */
  showEnquiry: boolean;
  question: Text;
  answer: Text;
  /** Other ways customers ask the same thing, in any language. */
  keywords: string[];
  updatedAt: string;
};

export type KnowledgeBase = { categories: Category[]; entries: Entry[] };

/** Only what is switched on, in a switched-on category, is ever used to answer. */
export function approved(kb: KnowledgeBase): Entry[] {
  const live = new Set(kb.categories.filter((c) => c.enabled).map((c) => c.id));
  return kb.entries.filter((e) => e.enabled && live.has(e.categoryId) && e.question.en.trim() && e.answer.en.trim() && e.answer.zh.trim());
}

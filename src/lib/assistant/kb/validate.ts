import type { Category, Entry } from "./types";

export type KbError = "required" | "tooLong" | "category" | "tooMany" | "sort";
export type KbErrors = Partial<Record<string, KbError>>;

type Read = (name: string) => string;

const text = (errors: KbErrors, read: Read, name: string, max: number, required: boolean) => {
  const v = read(name).trim().replace(/\r\n/g, "\n");
  if (required && !v) errors[name] = "required";
  else if (v.length > max) errors[name] = "tooLong";
  return v;
};
const sortOf = (errors: KbErrors, read: Read) => {
  const raw = read("sort").trim() || "0";
  if (!/^-?\d{1,5}$/.test(raw)) errors.sort = "sort";
  return Number(raw) || 0;
};

/** Reads the question form. Questions and answers need English and Chinese; Malay is optional. */
export function entryFromForm(read: Read, categories: Category[]): { value: Omit<Entry, "id" | "updatedAt">; errors: KbErrors } {
  const errors: KbErrors = {};
  const categoryId = read("categoryId");
  if (!categories.some((c) => c.id === categoryId)) errors.categoryId = "category";
  const keywords = read("keywords")
    .split(/[\n,，]/)
    .map((k) => k.trim())
    .filter(Boolean);
  if (keywords.length > 40 || keywords.some((k) => k.length > 80)) errors.keywords = "tooMany";
  const value = {
    categoryId,
    sort: sortOf(errors, read),
    enabled: read("enabled") === "on",
    showEnquiry: read("showEnquiry") === "on",
    question: { en: text(errors, read, "question_en", 300, true), zh: text(errors, read, "question_zh", 300, true), ms: text(errors, read, "question_ms", 300, false) },
    answer: { en: text(errors, read, "answer_en", 2000, true), zh: text(errors, read, "answer_zh", 2000, true), ms: text(errors, read, "answer_ms", 2000, false) },
    keywords: [...new Set(keywords)],
  };
  return { value, errors };
}

export function categoryFromForm(read: Read): { value: Omit<Category, "id">; errors: KbErrors } {
  const errors: KbErrors = {};
  const value = {
    name: { en: text(errors, read, "name_en", 120, true), zh: text(errors, read, "name_zh", 120, true), ms: text(errors, read, "name_ms", 120, false) },
    sort: sortOf(errors, read),
    enabled: read("enabled") === "on",
  };
  return { value, errors };
}

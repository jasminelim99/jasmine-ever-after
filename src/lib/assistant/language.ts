import type { Locale } from "@/i18n/config";

/** Replies follow the language the couple wrote in; the page language breaks ties. */
export function detectLanguage(text: string, fallback: Locale): Locale {
  const han = (text.match(/[㐀-鿿]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  // Too little text to tell (a number, "RM 5000?", an emoji): keep the page language.
  if (han === 0 && latin < 4) return fallback;
  if (han > 0 && han * 2 >= latin) return "zh";
  if (latin > 0 && han === 0) return "en";
  return fallback;
}

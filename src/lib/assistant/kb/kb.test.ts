import { describe, expect, it } from "vitest";
import seed from "./seed-v1.json";
import { respond } from "./respond";
import { replyLanguage, tokens } from "./match";
import type { KnowledgeBase } from "./types";

const kb = seed as KnowledgeBase;
const ask = (q: string, ui: "en" | "zh" | "ms" = "en") => respond(kb, q, ui);

describe("knowledge base answers", () => {
  it("answers every approved question with its own entry, in all three languages", () => {
    for (const e of kb.entries)
      for (const lang of ["en", "zh", "ms"] as const) {
        const r = ask(e.question[lang], lang);
        expect([e.id, lang, r.entryId]).toEqual([e.id, lang, e.id]);
        expect(r.lang).toBe(lang);
        expect(r.text).toBe(e.answer[lang]);
      }
  });

  it("understands everyday wording", () => {
    const cases: [string, string][] = [
      ["how much is a wedding?", "C1"],
      ["what's the price of your packages", "C5"],
      ["do you do weddings in Penang?", "D4"],
      ["can I mark guests as vegetarian", "E4"],
      ["is there a monthly fee", "H1"],
      ["does it work on iPad", "H4"],
      ["can you just do the decor for us", "B3"],
      ["你们有套餐吗", "C5"],
      ["婚礼大概要花多少钱", "C1"],
      ["可以帮我排座位吗", "E3"],
      ["boleh saya guna di telefon?", "H4"],
      ["berapa harga pakej perkahwinan", "C5"],
    ];
    for (const [q, id] of cases) expect([q, ask(q).entryId]).toEqual([q, id]);
  });

  it("does not stretch an unrelated answer to fit", () => {
    for (const q of [
      "Can you recommend a florist?",
      "What's the weather in Ipoh tomorrow?",
      "Is the Hilton available on 12 June?",
      "How many tables do we need for 300 people?",
      "Who won the football last night",
      "你们老板是谁",
      "可以推荐花艺师吗？",
      "你们卖婚纱吗",
      "What is your refund policy?",
      "Boleh dapat diskaun?",
      "明天会下雨吗",
      "Siapa pemilik syarikat ini?",
    ]) {
      const r = ask(q);
      expect([q, r.kind]).toEqual([q, "fallback"]);
      expect(r.enquiry).toBeTruthy();
    }
  });

  it("greets and thanks without repeating an introduction", () => {
    expect(ask("hi").kind).toBe("greeting");
    expect(ask("你好").lang).toBe("zh");
    expect(ask("terima kasih").kind).toBe("thanks");
    expect(ask("terima kasih").lang).toBe("ms");
  });

  it("offers the enquiry form where the answer calls for it", () => {
    expect(ask("Do you provide full wedding planning?").enquiry).toBe("Fill in the Wedding Planning Enquiry Form");
    expect(ask("Can I track RSVPs?").enquiry).toBeUndefined();
  });

  it("ignores switched-off entries and categories", () => {
    const off: KnowledgeBase = { ...kb, entries: kb.entries.map((e) => (e.id === "C5" ? { ...e, enabled: false } : e)) };
    expect(respond(off, "Do you have fixed wedding packages?", "en").entryId).not.toBe("C5");
    const noBudget: KnowledgeBase = { ...kb, categories: kb.categories.map((c) => (c.id === "budget" ? { ...c, enabled: false } : c)) };
    expect(respond(noBudget, "How much does a wedding cost?", "en").kind).toBe("fallback");
  });

  it("falls back to English when an entry has no Malay answer", () => {
    const noMs: KnowledgeBase = { ...kb, entries: kb.entries.map((e) => ({ ...e, answer: { ...e.answer, ms: "" } })) };
    const r = respond(noMs, "Adakah ini langganan bulanan?", "ms");
    expect(r.lang).toBe("en");
    expect(r.text).toBe(kb.entries.find((e) => e.id === "H1")!.answer.en);
  });
});

describe("language", () => {
  it("follows the customer's language", () => {
    expect(replyLanguage("How much does it cost?", "zh")).toBe("en");
    expect(replyLanguage("婚礼要多少钱", "en")).toBe("zh");
    expect(replyLanguage("Berapa kos perkahwinan?", "en")).toBe("ms");
    expect(replyLanguage("RM?", "zh")).toBe("zh");
  });
  it("splits Chinese into pairs and drops filler words", () => {
    expect(tokens("Can I track my RSVPs?")).toEqual(["track", "rsvp"]);
    expect(tokens("婚礼预算")).toEqual(["婚礼", "礼预", "预算"]);
  });
});

import { categoryFromForm, entryFromForm } from "./validate";

describe("admin forms", () => {
  const read = (v: Record<string, string>) => (k: string) => v[k] ?? "";
  it("needs English and Chinese, keeps Malay optional, splits keywords", () => {
    const { value, errors } = entryFromForm(
      read({ categoryId: "budget", sort: "6", enabled: "on", question_en: " Do you offer payment plans? ", question_zh: "可以分期付款吗？", answer_en: "Please ask our team.", answer_zh: "请咨询我们的团队。", keywords: "instalment\npayment plan, payment plan，分期" }),
      kb.categories,
    );
    expect(errors).toEqual({});
    expect(value).toMatchObject({ categoryId: "budget", sort: 6, enabled: true, showEnquiry: false, keywords: ["instalment", "payment plan", "分期"] });
    expect(value.question.en).toBe("Do you offer payment plans?");
    expect(entryFromForm(read({ categoryId: "nope", sort: "x" }), kb.categories).errors).toEqual({
      categoryId: "category", sort: "sort", question_en: "required", question_zh: "required", answer_en: "required", answer_zh: "required",
    });
  });
  it("validates categories", () => {
    expect(categoryFromForm(read({ name_en: "Gifts", name_zh: "礼品", enabled: "on" })).errors).toEqual({});
    expect(categoryFromForm(read({ name_en: "Gifts" })).errors).toEqual({ name_zh: "required" });
  });
});

import { describe, expect, it } from "vitest";
import { answerFor } from "./demo";
import { detectLanguage } from "./language";

const ctx = { attending: 0, totalBudget: null, currency: "MYR", daysToGo: null };

describe("assistant language", () => {
  it("replies in the language the question is written in", () => {
    expect(detectLanguage("什么时候寄请柬？", "en")).toBe("zh");
    expect(detectLanguage("When should we send invitations?", "zh")).toBe("en");
    expect(detectLanguage("RM 5000?", "zh")).toBe("zh");
    expect(answerFor("什么时候寄出请柬比较好？", "en", ctx).lang).toBe("zh");
    expect(answerFor("When should we send invitations?", "zh", ctx).text).toMatch(/six to eight weeks/);
  });
});

describe("demo guide", () => {
  it("uses the couple's own numbers when it has them", () => {
    const a = answerFor("How many tables do we need?", "en", { ...ctx, attending: 87 });
    expect(a.text).toMatch(/87 guests/);
    expect(a.text).toMatch(/9 tables/);
    const b = answerFor("预算应该怎么分配？", "zh", { ...ctx, totalBudget: 80000 });
    expect(b.text).toMatch(/RM/);
  });
  it("is honest about vendor recommendations and unknown questions", () => {
    expect(answerFor("Can you recommend a florist?", "en", ctx).text).toMatch(/can't recommend/);
    expect(answerFor("What is the capital of France?", "en", ctx).text).toMatch(/demo mode/);
  });
});

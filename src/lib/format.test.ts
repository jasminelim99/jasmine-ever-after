import { describe, expect, it } from "vitest";
import { daysUntil, formatMoney, percent } from "./format";
import { switchLocalePath } from "@/i18n/config";

describe("formatMoney", () => {
  it("formats Malaysian ringgit in English", () => {
    expect(formatMoney(48000, "en")).toMatch(/^RM\s48,000$/);
  });
  it("formats Malaysian ringgit in Chinese", () => {
    expect(formatMoney(48000, "zh")).toMatch(/RM\s?48,000/);
  });
  it("keeps other currencies possible", () => {
    expect(formatMoney(1000, "en", "SGD")).toMatch(/\$1,000/);
  });
});

describe("daysUntil", () => {
  it("counts calendar days", () => {
    expect(daysUntil(new Date(2027, 5, 12), new Date(2026, 11, 8, 23, 59))).toBe(186);
  });
  it("never goes below zero", () => {
    expect(daysUntil(new Date(2020, 0, 1), new Date(2026, 0, 1))).toBe(0);
  });
});

describe("percent", () => {
  it("rounds and clamps", () => {
    expect(percent(29, 42)).toBe(69);
    expect(percent(5, 0)).toBe(0);
    expect(percent(50, 40)).toBe(100);
  });
});

describe("switchLocalePath", () => {
  it("swaps the locale segment", () => {
    expect(switchLocalePath("/en/features", "zh")).toBe("/zh/features");
    expect(switchLocalePath("/zh", "en")).toBe("/en");
    expect(switchLocalePath("/", "zh")).toBe("/zh");
  });
});

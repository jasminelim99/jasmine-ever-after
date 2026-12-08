import { describe, expect, it } from "vitest";
import en from "./dictionaries/en.json";
import zh from "./dictionaries/zh.json";

function shape(value: unknown, path = ""): string[] {
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  return [`${path}:${typeof value}`];
}

describe("dictionaries", () => {
  it("Chinese has exactly the same keys as English", () => {
    expect(shape(zh)).toEqual(shape(en));
  });
});

import { describe, expect, it } from "vitest";
import en from "@/i18n/dictionaries/en.json";
import zh from "@/i18n/dictionaries/zh.json";
import { budgets, celebrationTypes, enquiryStatuses, planningStatuses, services, styles } from "./options";
import { formatPhone, normalisePhone } from "./phone";
import { draftFromUnknown, emptyDraft, newReference, stepErrors, toEnquiryInput, validateDraft, type Draft } from "./schema";
import { buildWhatsAppMessage, whatsappLink } from "./whatsapp";
import { matches, parseFilter, searchTerm } from "./filter";

const today = "2026-12-08";
const complete: Draft = {
  ...emptyDraft,
  brideName: "Tan Mei Ling",
  groomName: "Lim Wei Jie",
  whatsapp: "012-345 6789",
  email: "Mei@Example.com",
  location: "PJ",
  weddingDate: "2027-10-16",
  celebration: "chinese",
  guests: "200",
  venue: "",
  services: ["venue", "fullPlanning"],
  styles: ["garden"],
  budget: "50to80",
  planningStatus: "justStarted",
  notes: "Tea ceremony & dinner",
  consent: true,
};

describe("phone numbers", () => {
  it("reads Malaysian numbers in the ways people type them", () => {
    for (const v of ["012-345 6789", "0123456789", "+60 12-345 6789", "60123456789", "123456789", "(012) 345-6789"])
      expect(normalisePhone(v)).toBe("60123456789");
    expect(normalisePhone("011-2345 6789")).toBe("601123456789");
  });
  it("keeps other countries when a + is given", () => {
    expect(normalisePhone("+65 9123 4567")).toBe("6591234567");
    expect(normalisePhone("0065 9123 4567")).toBe("6591234567");
  });
  it("refuses things that aren't phone numbers", () => {
    for (const v of ["", "abc", "12345", "+0123456789", "012-345 6789 ext 2", "6012"]) expect(normalisePhone(v)).toBeNull();
  });
  it("formats for reading", () => {
    expect(formatPhone("60123456789")).toBe("+60 12-345 6789");
    expect(formatPhone("601123456789")).toBe("+60 11-2345 6789");
    expect(formatPhone("6591234567")).toBe("+6591234567");
  });
});

describe("assessment validation", () => {
  it("accepts a complete assessment", () => {
    expect(validateDraft(complete, today)).toEqual({});
  });
  it("requires the essentials on each step", () => {
    expect(stepErrors(1, emptyDraft, today)).toEqual({ brideName: "required", groomName: "required", whatsapp: "required" });
    expect(stepErrors(2, emptyDraft, today)).toEqual({ location: "required", weddingDate: "required", celebration: "pickOne", guests: "required" });
    expect(stepErrors(3, emptyDraft, today)).toEqual({ services: "pickOne" });
    expect(stepErrors(4, emptyDraft, today)).toEqual({ budget: "pickOne", planningStatus: "pickOne" });
    expect(stepErrors("review", emptyDraft, today)).toEqual({ consent: "consent" });
  });
  it("checks formats", () => {
    const e = validateDraft({ ...complete, whatsapp: "12", email: "nope", weddingDate: "2026-01-01", guests: "0" }, today);
    expect(e).toEqual({ whatsapp: "phone", email: "email", weddingDate: "past", guests: "guests" });
  });
  it("lets the date wait, and asks for the type when it's something else", () => {
    expect(validateDraft({ ...complete, weddingDate: "", dateUndecided: true }, today)).toEqual({});
    expect(validateDraft({ ...complete, celebration: "other" }, today)).toEqual({ celebrationOther: "required" });
  });
  it("refuses unknown choices from a tampered request", () => {
    const d = draftFromUnknown({ ...complete, services: ["hack"], budget: "free", guests: 120 })!;
    expect(validateDraft(d, today)).toEqual({ services: "pickOne", budget: "pickOne" });
    expect(d.guests).toBe("120");
    expect(draftFromUnknown("x")).toBeNull();
  });
  it("cleans the stored record", () => {
    const e = toEnquiryInput({ ...complete, brideName: "  Tan   Mei Ling " }, "en", today);
    expect(e).toMatchObject({ brideName: "Tan Mei Ling", whatsapp: "60123456789", email: "mei@example.com", guests: 200, venue: null, services: ["fullPlanning", "venue"] });
    expect(() => toEnquiryInput(emptyDraft, "en", today)).toThrow();
  });
  it("makes readable references", () => {
    expect(newReference()).toMatch(/^JEA-[2-9A-HJKMNP-Z]{6}$/);
  });
});

describe("WhatsApp message", () => {
  const labels = (a: typeof en.assessment) => ({ ...a.whatsapp, options: a.options });
  const input = toEnquiryInput(complete, "en", today);
  const text = buildWhatsAppMessage(input, labels(en.assessment), { reference: "JEA-ABC234", formatDate: () => "16 October 2027" });

  it("includes every answer", () => {
    for (const piece of ["Tan Mei Ling", "Lim Wei Jie", "+60 12-345 6789", "mei@example.com", "PJ", "16 October 2027", "Chinese", "200", "Full Wedding Planning", "Venue Selection & Coordination", "Garden / Outdoor Wedding", "RM50K – RM80K", "Just started", "Tea ceremony & dinner", "JEA-ABC234"])
      expect(text).toContain(piece);
  });
  it("works in Chinese", () => {
    const zhText = buildWhatsAppMessage(input, labels(zh.assessment), { formatDate: () => "2027年10月16日" });
    expect(zhText).toContain("全程婚礼策划");
    expect(zhText).toContain("新娘：Tan Mei Ling");
  });
  it("encodes the message into a click-to-chat link", () => {
    const link = whatsappLink("+60 12-345 6789", text);
    expect(link.startsWith("https://wa.me/60123456789?text=")).toBe(true);
    expect(decodeURIComponent(link.split("?text=")[1])).toBe(text);
    expect(link.split("?text=")[1]).not.toMatch(/[\s&#]/);
    expect(whatsappLink("60123456789")).toBe("https://wa.me/60123456789");
  });
});

describe("admin filters", () => {
  const e = { ...toEnquiryInput(complete, "en", today), id: "1", reference: "JEA-ABC234", createdAt: "", status: "new" as const, internalNotes: [] };
  it("parses only well-formed filters", () => {
    expect(parseFilter({ q: " Mei ", status: "contacted", from: "2027-01-01", to: "bad" })).toEqual({ q: "Mei", status: "contacted", from: "2027-01-01", to: null });
    expect(parseFilter({ status: "deleted" }).status).toBeNull();
  });
  it("searches by name or reference, and filters by status and date", () => {
    const f = parseFilter({});
    expect(matches(e, { ...f, q: "wei jie" })).toBe(true);
    expect(matches(e, { ...f, q: "abc234" })).toBe(true);
    expect(matches(e, { ...f, q: "someone" })).toBe(false);
    expect(matches(e, { ...f, status: "closed" })).toBe(false);
    expect(matches(e, { ...f, from: "2027-10-01", to: "2027-10-31" })).toBe(true);
    expect(matches(e, { ...f, from: "2027-11-01" })).toBe(false);
    expect(matches({ ...e, weddingDate: null }, { ...f, from: "2027-01-01" })).toBe(false);
  });
  it("strips characters that could change a database filter", () => {
    expect(searchTerm("Mei,status.eq.closed)(*%")).toBe("Mei status.eq.closed");
  });
});

describe("dictionary covers every option", () => {
  it("labels each choice in both languages", () => {
    for (const a of [en.assessment, zh.assessment]) {
      expect(Object.keys(a.options.celebration)).toEqual([...celebrationTypes]);
      expect(Object.keys(a.options.services)).toEqual([...services]);
      expect(Object.keys(a.options.styles)).toEqual([...styles]);
      expect(Object.keys(a.options.budget)).toEqual([...budgets]);
      expect(Object.keys(a.options.planningStatus)).toEqual([...planningStatuses]);
    }
    for (const t of [en.admin, zh.admin]) expect(Object.keys(t.statuses)).toEqual([...enquiryStatuses]);
  });
});

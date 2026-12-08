import {
  budgets, celebrationTypes, enquiryStatuses, isOneOf, planningStatuses, services, styles,
  type Budget, type CelebrationType, type EnquiryStatus, type PlanningStatus, type Service, type Style,
} from "./options";
import { normalisePhone } from "./phone";

/** What the assessment form holds while the couple fills it in. */
export type Draft = {
  brideName: string;
  groomName: string;
  whatsapp: string;
  email: string;
  location: string;
  weddingDate: string;
  dateUndecided: boolean;
  celebration: CelebrationType | "";
  celebrationOther: string;
  guests: string;
  venue: string;
  services: Service[];
  styles: Style[];
  budget: Budget | "";
  planningStatus: PlanningStatus | "";
  notes: string;
  consent: boolean;
  /** Left empty by people; bots fill it in. */
  website: string;
};

export const emptyDraft: Draft = {
  brideName: "", groomName: "", whatsapp: "", email: "",
  location: "", weddingDate: "", dateUndecided: false, celebration: "", celebrationOther: "", guests: "", venue: "",
  services: [], styles: [],
  budget: "", planningStatus: "", notes: "",
  consent: false, website: "",
};

/** A validated assessment, as it is stored. */
export type EnquiryInput = {
  locale: "en" | "zh";
  brideName: string;
  groomName: string;
  whatsapp: string;
  email: string | null;
  location: string;
  weddingDate: string | null;
  celebration: CelebrationType;
  celebrationOther: string | null;
  guests: number;
  venue: string | null;
  services: Service[];
  styles: Style[];
  budget: Budget;
  planningStatus: PlanningStatus;
  notes: string | null;
};

export type EnquiryNote = { id: string; body: string; createdAt: string };

export type Enquiry = EnquiryInput & {
  id: string;
  reference: string;
  createdAt: string;
  status: EnquiryStatus;
  internalNotes: EnquiryNote[];
};

export type FieldError = "required" | "phone" | "email" | "date" | "past" | "guests" | "tooLong" | "pickOne" | "consent";
export type Errors = Partial<Record<keyof Draft, FieldError>>;

export const limits = { name: 80, email: 120, location: 120, venue: 160, other: 60, notes: 2000 } as const;

/** Fields checked on each step; "review" is the last screen before sending. */
export const stepFields = {
  1: ["brideName", "groomName", "whatsapp", "email"],
  2: ["location", "weddingDate", "celebration", "celebrationOther", "guests", "venue"],
  3: ["services", "styles"],
  4: ["budget", "planningStatus", "notes"],
  review: ["consent"],
} as const satisfies Record<string, readonly (keyof Draft)[]>;
export type Step = keyof typeof stepFields;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

function text(errors: Errors, key: keyof Draft, value: string, max: number, required: boolean) {
  const v = value.trim();
  if (required && !v) errors[key] = "required";
  else if (v.length > max) errors[key] = "tooLong";
}

/** Checks every field; `today` is "YYYY-MM-DD" so a date in the past can be caught. */
export function validateDraft(d: Draft, today: string): Errors {
  const e: Errors = {};
  text(e, "brideName", d.brideName, limits.name, true);
  text(e, "groomName", d.groomName, limits.name, true);
  if (!d.whatsapp.trim()) e.whatsapp = "required";
  else if (!normalisePhone(d.whatsapp)) e.whatsapp = "phone";
  if (d.email.trim() && (!EMAIL.test(d.email.trim()) || d.email.trim().length > limits.email)) e.email = "email";

  text(e, "location", d.location, limits.location, true);
  if (!d.dateUndecided) {
    const valid = ISO.test(d.weddingDate) && !Number.isNaN(Date.parse(`${d.weddingDate}T00:00:00Z`));
    if (!d.weddingDate) e.weddingDate = "required";
    else if (!valid) e.weddingDate = "date";
    else if (d.weddingDate < today) e.weddingDate = "past";
  }
  if (!isOneOf(celebrationTypes, d.celebration)) e.celebration = "pickOne";
  else if (d.celebration === "other") text(e, "celebrationOther", d.celebrationOther, limits.other, true);
  const g = d.guests.trim();
  if (!g) e.guests = "required";
  else if (!/^\d{1,4}$/.test(g) || Number(g) < 1 || Number(g) > 5000) e.guests = "guests";
  text(e, "venue", d.venue, limits.venue, false);

  if (d.services.length === 0 || !d.services.every((s) => isOneOf(services, s))) e.services = "pickOne";
  if (!d.styles.every((s) => isOneOf(styles, s))) e.styles = "pickOne";

  if (!isOneOf(budgets, d.budget)) e.budget = "pickOne";
  if (!isOneOf(planningStatuses, d.planningStatus)) e.planningStatus = "pickOne";
  text(e, "notes", d.notes, limits.notes, false);

  if (!d.consent) e.consent = "consent";
  return e;
}

/** Errors that belong to one step only. */
export function stepErrors(step: Step, d: Draft, today: string): Errors {
  const all = validateDraft(d, today);
  const out: Errors = {};
  for (const k of stepFields[step]) if (all[k]) out[k] = all[k];
  return out;
}

const clean = (s: string) => s.trim().replace(/\s+/g, " ");
const optional = (s: string) => (s.trim() ? s.trim() : null);

/** Turns a complete, valid draft into what is stored. Throws if the draft is not valid. */
export function toEnquiryInput(d: Draft, locale: "en" | "zh", today: string): EnquiryInput {
  const errors = validateDraft(d, today);
  if (Object.keys(errors).length) throw new Error("invalid draft");
  return {
    locale,
    brideName: clean(d.brideName),
    groomName: clean(d.groomName),
    whatsapp: normalisePhone(d.whatsapp)!,
    email: optional(d.email)?.toLowerCase() ?? null,
    location: clean(d.location),
    weddingDate: d.dateUndecided ? null : d.weddingDate,
    celebration: d.celebration as CelebrationType,
    celebrationOther: d.celebration === "other" ? clean(d.celebrationOther) : null,
    guests: Number(d.guests.trim()),
    venue: optional(d.venue) && clean(d.venue),
    services: services.filter((s) => d.services.includes(s)),
    styles: styles.filter((s) => d.styles.includes(s)),
    budget: d.budget as Budget,
    planningStatus: d.planningStatus as PlanningStatus,
    notes: optional(d.notes),
  };
}

/** Reads an untrusted request body into a draft, dropping anything unexpected. */
export function draftFromUnknown(body: unknown): Draft | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string).slice(0, 4000) : "");
  const list = (k: string) => (Array.isArray(b[k]) ? (b[k] as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 20) : []);
  return {
    brideName: str("brideName"), groomName: str("groomName"), whatsapp: str("whatsapp"), email: str("email"),
    location: str("location"), weddingDate: str("weddingDate"), dateUndecided: b.dateUndecided === true,
    celebration: str("celebration") as Draft["celebration"], celebrationOther: str("celebrationOther"),
    guests: typeof b.guests === "number" ? String(b.guests) : str("guests"), venue: str("venue"),
    services: list("services") as Service[], styles: list("styles") as Style[],
    budget: str("budget") as Draft["budget"], planningStatus: str("planningStatus") as Draft["planningStatus"],
    notes: str("notes"), consent: b.consent === true, website: str("website"),
  };
}

export const isStatus = (v: unknown): v is EnquiryStatus => isOneOf(enquiryStatuses, v);

/** "YYYY-MM-DD" for a date in the viewer's own calendar. */
export function todayISO(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** Short reference a couple can quote: JEA-7K2M9Q. No easily confused characters. */
export function newReference(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  return `JEA-${Array.from(random(6), (b) => alphabet[b % alphabet.length]).join("")}`;
}

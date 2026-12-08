/** Fixed choices in the wedding assessment. Labels live in the dictionaries under assessment.options. */
export const celebrationTypes = ["chinese", "malay", "indian", "western", "fusion", "other"] as const;
export type CelebrationType = (typeof celebrationTypes)[number];

export const services = [
  "fullPlanning",
  "concept",
  "venue",
  "decoration",
  "dayCoordination",
  "timeline",
  "budget",
  "vendors",
] as const;
export type Service = (typeof services)[number];

export const styles = [
  "modernElegant",
  "luxuryGlamorous",
  "romanticFloral",
  "minimalist",
  "garden",
  "traditional",
  "chineseModern",
  "rustic",
] as const;
export type Style = (typeof styles)[number];

export const budgets = ["under30", "30to50", "50to80", "80to100", "over100", "notSure"] as const;
export type Budget = (typeof budgets)[number];

export const planningStatuses = ["justStarted", "venueConfirmed", "vendorsBooked", "needSupport"] as const;
export type PlanningStatus = (typeof planningStatuses)[number];

export const enquiryStatuses = ["new", "contacted", "consultation", "proposal", "confirmed", "closed"] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];

export const isOneOf = <T extends string>(list: readonly T[], v: unknown): v is T =>
  typeof v === "string" && (list as readonly string[]).includes(v);

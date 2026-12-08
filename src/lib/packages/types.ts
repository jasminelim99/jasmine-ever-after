import type { Locale } from "@/i18n/config";

/** A package the business sells. Names and prices are the owner's; the site adds nothing to them. */
export interface Package {
  id: string;
  name: Record<Locale, string>;
  /** Whole Malaysian ringgit. */
  price: number;
  sort: number;
  enabled: boolean;
}

/** The two confirmed packages, used until the database holds the owner's edits. */
export const defaultPackages: Package[] = [
  { id: "package-1", name: { en: "Package 1", zh: "配套一" }, price: 3888, sort: 1, enabled: true },
  { id: "package-2", name: { en: "Package 2", zh: "配套二" }, price: 6888, sort: 2, enabled: true },
];

/**
 * Where a customer is with a package. Payment happens in person at the store, so every step
 * after "interested" is set by the team by hand; nothing on the website moves a customer to
 * "paid" or "activated".
 */
export const paymentStatuses = ["not_purchased", "interested", "pending_payment", "paid", "activated"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];
export const isPaymentStatus = (v: unknown): v is PaymentStatus => paymentStatuses.includes(v as PaymentStatus);

export interface StatusChange {
  at: string;
  from: PaymentStatus | null;
  to: PaymentStatus;
  note: string | null;
}

/** The team's record of one customer and their package. Kept separate from any login account. */
export interface CustomerPackage {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  /** International digits, e.g. 60123456789. */
  whatsapp: string;
  email: string | null;
  /** The wedding assessment this record came from, if any. */
  enquiryId: string | null;
  enquiryReference: string | null;
  /** Linked once customer accounts exist; null until the team links one. */
  userId: string | null;
  packageId: string | null;
  status: PaymentStatus;
  /** Ringgit received at the store, recorded when the team confirms payment. */
  amountPaid: number | null;
  paidAt: string | null;
  /** e.g. the store receipt number. */
  paymentNote: string | null;
  activatedAt: string | null;
  notes: string | null;
  history: StatusChange[];
}

/** "RM3,888" in every language, as the business writes its prices. */
export function formatRM(amount: number): string {
  return `RM${Math.round(amount).toLocaleString("en-MY")}`;
}

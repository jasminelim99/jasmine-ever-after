import type { CustomerPackage, PaymentStatus } from "./types";

export type StatusError = "needsPackage" | "needsAmount" | "needsConfirmation" | "needsPayment";

export interface StatusRequest {
  to: PaymentStatus;
  /** Ringgit received, required when confirming payment. */
  amount?: number | null;
  /** The team member ticked "payment was received in person at the store". */
  confirmed?: boolean;
  paymentNote?: string | null;
  note?: string | null;
}

const rank: Record<PaymentStatus, number> = { not_purchased: 0, interested: 1, pending_payment: 2, paid: 3, activated: 4 };

/**
 * The only way a record's status changes. Payment is confirmed by hand, and access can only be
 * activated after a confirmed payment. Moving a record back (a correction or a refund) clears
 * what no longer holds, and every change is kept in the history.
 */
export function changeStatus(
  record: CustomerPackage,
  req: StatusRequest,
  now: Date = new Date(),
): { ok: true; value: CustomerPackage } | { ok: false; error: StatusError } {
  const at = now.toISOString();
  const next: CustomerPackage = { ...record, history: [...record.history] };

  if (req.to === "pending_payment" && !record.packageId) return { ok: false, error: "needsPackage" };
  if (req.to === "paid" && record.status !== "activated") {
    if (!record.packageId) return { ok: false, error: "needsPackage" };
    if (!req.amount || !Number.isInteger(req.amount) || req.amount <= 0) return { ok: false, error: "needsAmount" };
    if (!req.confirmed) return { ok: false, error: "needsConfirmation" };
    next.amountPaid = req.amount;
    next.paidAt = at;
    next.paymentNote = req.paymentNote?.trim() || null;
  }
  if (req.to === "activated") {
    if (!record.paidAt || rank[record.status] < rank.paid) return { ok: false, error: "needsPayment" };
    next.activatedAt = at;
  }
  if (rank[req.to] < rank.activated) next.activatedAt = null;
  if (rank[req.to] < rank.paid) {
    next.paidAt = null;
    next.amountPaid = null;
    next.paymentNote = null;
  }

  next.status = req.to;
  next.updatedAt = at;
  next.history.push({ at, from: record.status, to: req.to, note: req.note?.trim() || null });
  return { ok: true, value: next };
}

/** Whether this record grants the customer their package. Only a hand-activated record does. */
export const hasActiveAccess = (record: Pick<CustomerPackage, "status" | "paidAt">): boolean =>
  record.status === "activated" && record.paidAt !== null;

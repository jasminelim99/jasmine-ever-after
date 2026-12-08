import { describe, expect, it } from "vitest";
import { changeStatus, hasActiveAccess } from "./rules";
import { defaultPackages, formatRM, type CustomerPackage } from "./types";
import { customerFromForm, packageFromForm, parseRM } from "./validate";

const base: CustomerPackage = {
  id: "c1", createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z",
  name: "Mei & Adam", whatsapp: "60123456789", email: null, enquiryId: null, enquiryReference: null, userId: null,
  packageId: "package-1", status: "interested", amountPaid: null, paidAt: null, paymentNote: null, activatedAt: null,
  notes: null, history: [],
};
const now = new Date("2026-12-08T10:00:00.000Z");

describe("packages", () => {
  it("ships the two confirmed packages in ringgit", () => {
    expect(defaultPackages.map((p) => [p.name.en, formatRM(p.price)])).toEqual([["Package 1", "RM3,888"], ["Package 2", "RM6,888"]]);
  });

  it("parses typed prices", () => {
    expect(parseRM("RM 6,888")).toBe(6888);
    expect(parseRM("3888")).toBe(3888);
    expect(parseRM("38.88")).toBeNull();
    expect(parseRM("0")).toBeNull();
    expect(parseRM("")).toBeNull();
  });

  it("validates package edits", () => {
    const read = (v: Record<string, string>) => (k: string) => v[k] ?? "";
    expect(packageFromForm(read({ nameEn: "Package 1", nameZh: "配套一", price: "4,288", enabled: "on" }), defaultPackages[0]).value.price).toBe(4288);
    expect(packageFromForm(read({ nameEn: "", nameZh: "配套一", price: "abc" }), defaultPackages[0]).errors).toEqual({ nameEn: "name", price: "price" });
  });

  it("validates customer details", () => {
    const read = (v: Record<string, string>) => (k: string) => v[k] ?? "";
    const ok = customerFromForm(read({ name: "Mei", whatsapp: "012-345 6789", packageId: "package-2" }), ["package-1", "package-2"]);
    expect(ok.errors).toEqual({});
    expect(ok.value.whatsapp).toBe("60123456789");
    expect(customerFromForm(read({ name: "", whatsapp: "12", email: "x@", packageId: "gold" }), ["package-1"]).errors).toEqual({
      name: "name", whatsapp: "whatsapp", email: "email", packageId: "packageId",
    });
  });
});

describe("in-store payment rules", () => {
  it("never activates without a confirmed payment", () => {
    expect(changeStatus(base, { to: "activated" }, now)).toEqual({ ok: false, error: "needsPayment" });
    expect(changeStatus({ ...base, status: "pending_payment" }, { to: "activated" }, now)).toEqual({ ok: false, error: "needsPayment" });
  });

  it("requires a package, an amount and the team's confirmation to mark paid", () => {
    expect(changeStatus({ ...base, packageId: null }, { to: "paid", amount: 3888, confirmed: true }, now)).toEqual({ ok: false, error: "needsPackage" });
    expect(changeStatus(base, { to: "paid", amount: null, confirmed: true }, now)).toEqual({ ok: false, error: "needsAmount" });
    expect(changeStatus(base, { to: "paid", amount: 3888, confirmed: false }, now)).toEqual({ ok: false, error: "needsConfirmation" });
  });

  it("records payment, then activation, keeping history", () => {
    const paid = changeStatus(base, { to: "paid", amount: 3888, confirmed: true, paymentNote: " R-001 " }, now);
    expect(paid.ok).toBe(true);
    if (!paid.ok) return;
    expect(paid.value).toMatchObject({ status: "paid", amountPaid: 3888, paidAt: now.toISOString(), paymentNote: "R-001", activatedAt: null });
    expect(hasActiveAccess(paid.value)).toBe(false);
    const active = changeStatus(paid.value, { to: "activated" }, now);
    expect(active.ok && active.value.activatedAt).toBe(now.toISOString());
    expect(active.ok && hasActiveAccess(active.value)).toBe(true);
    expect(active.ok && active.value.history.map((h) => `${h.from}>${h.to}`)).toEqual(["interested>paid", "paid>activated"]);
  });

  it("deactivating keeps the payment; moving back before paid clears it", () => {
    const active: CustomerPackage = { ...base, status: "activated", amountPaid: 3888, paidAt: now.toISOString(), activatedAt: now.toISOString() };
    const off = changeStatus(active, { to: "paid" }, now);
    expect(off.ok && off.value).toMatchObject({ status: "paid", amountPaid: 3888, activatedAt: null });
    const back = changeStatus(active, { to: "interested", note: "refund" }, now);
    expect(back.ok && back.value).toMatchObject({ status: "interested", amountPaid: null, paidAt: null, activatedAt: null });
    expect(back.ok && back.value.history.at(-1)?.note).toBe("refund");
  });

  it("needs a package before awaiting payment", () => {
    expect(changeStatus({ ...base, packageId: null }, { to: "pending_payment" }, now)).toEqual({ ok: false, error: "needsPackage" });
  });
});

"use server";

import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { isAdmin } from "@/lib/admin/session";
import { getStore } from "@/lib/enquiry/store";
import { changeStatus } from "@/lib/packages/rules";
import { getPackageStore } from "@/lib/packages/store";
import { isPaymentStatus, type CustomerPackage } from "@/lib/packages/types";
import { customerFromForm, parseRM, type CustomerErrors } from "@/lib/packages/validate";

export type CustomerFormState = { errors: CustomerErrors; failed?: boolean };

const langOf = (form: FormData): Locale => {
  const l = String(form.get("lang") ?? "");
  return isLocale(l) ? l : "en";
};
const recordPath = (lang: Locale, id: string) => `/${lang}/admin/payments/${encodeURIComponent(id)}`;

/** Every action is a public endpoint: each checks the session and that records can be kept. */
async function requireStore(lang: Locale) {
  if (!(await isAdmin())) redirect(`/${lang}/admin/login`);
  const store = getPackageStore();
  if (!store.editable) redirect(`/${lang}/admin/payments`);
  return store;
}

export async function saveCustomer(_: CustomerFormState, form: FormData): Promise<CustomerFormState> {
  const lang = langOf(form);
  const store = await requireStore(lang);
  const packages = await store.listPackages();
  const { value, errors } = customerFromForm((n) => String(form.get(n) ?? ""), packages.map((p) => p.id));
  if (Object.keys(errors).length) return { errors };

  const id = String(form.get("id") ?? "");
  const now = new Date().toISOString();
  let record: CustomerPackage;
  if (id) {
    const existing = await store.getCustomer(id);
    if (!existing) redirect(`/${lang}/admin/payments`);
    // Once paid, the package bought is part of the payment record: it changes only by moving the status back.
    const packageId = existing.paidAt ? existing.packageId : value.packageId;
    record = { ...existing, ...value, packageId, updatedAt: now };
  } else {
    // Linking to an assessment: only ever to one that exists, with its own reference.
    let enquiryId: string | null = null;
    let enquiryReference: string | null = null;
    const fromEnquiry = String(form.get("enquiryId") ?? "");
    if (fromEnquiry) {
      const enquiry = await getStore()?.get(fromEnquiry).catch(() => null);
      if (enquiry) ({ id: enquiryId, reference: enquiryReference } = enquiry);
    }
    record = {
      ...value, id: crypto.randomUUID(), createdAt: now, updatedAt: now, enquiryId, enquiryReference, userId: null,
      status: "interested", amountPaid: null, paidAt: null, paymentNote: null, activatedAt: null,
      history: [{ at: now, from: null, to: "interested", note: null }],
    };
  }
  try {
    await store.saveCustomer(record);
  } catch (error) {
    console.error("[payments] save failed", error instanceof Error ? error.message : error);
    return { errors: {}, failed: true };
  }
  redirect(`${recordPath(lang, record.id)}?saved=details`);
}

export async function setPaymentStatus(form: FormData) {
  const lang = langOf(form);
  const store = await requireStore(lang);
  const id = String(form.get("id") ?? "");
  const to = form.get("to");
  const record = await store.getCustomer(id);
  if (!record || !isPaymentStatus(to)) redirect(`/${lang}/admin/payments`);
  const result = changeStatus(record, {
    to,
    amount: parseRM(String(form.get("amount") ?? "")),
    confirmed: form.get("confirmed") === "on",
    paymentNote: String(form.get("paymentNote") ?? "").slice(0, 200),
    note: String(form.get("note") ?? "").slice(0, 500),
  });
  if (!result.ok) redirect(`${recordPath(lang, id)}?e=${result.error}#status`);
  try {
    await store.saveCustomer(result.value);
  } catch (error) {
    console.error("[payments] status save failed", error instanceof Error ? error.message : error);
    redirect(`${recordPath(lang, id)}?e=failed#status`);
  }
  redirect(`${recordPath(lang, id)}?saved=status#status`);
}

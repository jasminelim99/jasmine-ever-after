"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { isLocale, type Locale } from "@/i18n/config";
import { isAdmin } from "@/lib/admin/session";
import { PACKAGES_TAG } from "@/lib/packages/catalogue";
import { getPackageStore } from "@/lib/packages/store";
import { packageFromForm } from "@/lib/packages/validate";

const langOf = (form: FormData): Locale => {
  const l = String(form.get("lang") ?? "");
  return isLocale(l) ? l : "en";
};

/** A server action is a public endpoint: it checks the session itself. */
export async function savePackage(form: FormData) {
  const lang = langOf(form);
  if (!(await isAdmin())) redirect(`/${lang}/admin/login`);
  const base = `/${lang}/admin/packages`;
  const store = getPackageStore();
  if (!store.editable) redirect(base);
  const id = String(form.get("id") ?? "");
  const current = (await store.listPackages()).find((p) => p.id === id);
  if (!current) redirect(base);
  const { value, errors } = packageFromForm((n) => String(form.get(n) ?? ""), current);
  const codes = Object.keys(errors);
  if (codes.length) redirect(`${base}?id=${encodeURIComponent(id)}&e=${codes.join(",")}#${id}`);
  try {
    await store.savePackage(value);
  } catch (error) {
    console.error("[packages] save failed", error instanceof Error ? error.message : error);
    redirect(`${base}?id=${encodeURIComponent(id)}&e=failed#${id}`);
  }
  updateTag(PACKAGES_TAG);
  redirect(`${base}?saved=${encodeURIComponent(id)}#${id}`);
}

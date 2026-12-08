"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { ADMIN_COOKIE, isAdmin, newSessionValue, passwordMatches } from "@/lib/admin/session";
import { isStatus } from "@/lib/enquiry/schema";
import { getStore } from "@/lib/enquiry/store";
import { clientKey, rateLimiter } from "@/lib/server/rate-limit";

const allowLogin = rateLimiter(8, 15 * 60 * 1000);

const langOf = (form: FormData): Locale => {
  const l = String(form.get("lang") ?? "");
  return isLocale(l) ? l : "en";
};
const enquiryPath = (lang: Locale, id: string) => `/${lang}/admin/enquiries/${encodeURIComponent(id)}`;

export async function login(form: FormData) {
  const lang = langOf(form);
  if (!allowLogin(clientKey(await headers()))) redirect(`/${lang}/admin/login?e=limited`);
  if (!passwordMatches(String(form.get("password") ?? ""))) redirect(`/${lang}/admin/login?e=wrong`);
  const { value, maxAge } = newSessionValue();
  (await cookies()).set(ADMIN_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge,
  });
  redirect(`/${lang}/admin/enquiries`);
}

export async function logout(form: FormData) {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect(`/${langOf(form)}/admin/login`);
}

/** Every change below re-checks the session: a server action is a public endpoint. */
async function requireAdmin(lang: Locale) {
  if (!(await isAdmin())) redirect(`/${lang}/admin/login`);
  const store = getStore();
  if (!store) redirect(`/${lang}/admin/enquiries`);
  return store;
}

export async function updateStatus(form: FormData) {
  const lang = langOf(form);
  const store = await requireAdmin(lang);
  const id = String(form.get("id") ?? "");
  const status = form.get("status");
  if (!id || !isStatus(status)) redirect(enquiryPath(lang, id));
  await store.setStatus(id, status);
  redirect(`${enquiryPath(lang, id)}?saved=status`);
}

export async function addNote(form: FormData) {
  const lang = langOf(form);
  const store = await requireAdmin(lang);
  const id = String(form.get("id") ?? "");
  const body = String(form.get("body") ?? "").trim().slice(0, 4000);
  if (id && body) await store.addNote(id, body);
  redirect(`${enquiryPath(lang, id)}${body ? "?saved=note" : ""}#notes`);
}

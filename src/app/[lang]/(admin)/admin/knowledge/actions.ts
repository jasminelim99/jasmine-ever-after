"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { isLocale, type Locale } from "@/i18n/config";
import { isAdmin } from "@/lib/admin/session";
import { getKnowledgeStore } from "@/lib/assistant/kb/store";
import { categoryFromForm, entryFromForm, type KbErrors } from "@/lib/assistant/kb/validate";

export type FormState = { errors: KbErrors; failed?: boolean; readOnly?: boolean };

const langOf = (form: FormData): Locale => {
  const l = String(form.get("lang") ?? "");
  return isLocale(l) ? l : "en";
};
const reader = (form: FormData) => (name: string) => String(form.get(name) ?? "");
const validId = (id: string) => /^[A-Za-z0-9_-]{1,64}$/.test(id);

/** A server action is a public endpoint: every one checks the session and that editing is possible. */
async function editableStore(lang: Locale) {
  if (!(await isAdmin())) redirect(`/${lang}/admin/login`);
  const store = getKnowledgeStore();
  return store.editable ? store : null;
}

export async function saveEntry(_: FormState, form: FormData): Promise<FormState> {
  const lang = langOf(form);
  const store = await editableStore(lang);
  if (!store) return { errors: {}, readOnly: true };
  const kb = await store.load();
  const { value, errors } = entryFromForm(reader(form), kb.categories);
  if (Object.keys(errors).length) return { errors };
  const given = String(form.get("id") ?? "");
  const id = given && given !== "new" && validId(given) ? given : crypto.randomUUID();
  try {
    await store.saveEntry({ ...value, id, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[knowledge] save failed", error instanceof Error ? error.message : error);
    return { errors: {}, failed: true };
  }
  redirect(`/${lang}/admin/knowledge?saved=${encodeURIComponent(id)}#${encodeURIComponent(id)}`);
}

export async function saveCategory(_: FormState, form: FormData): Promise<FormState> {
  const lang = langOf(form);
  const store = await editableStore(lang);
  if (!store) return { errors: {}, readOnly: true };
  const { value, errors } = categoryFromForm(reader(form));
  if (Object.keys(errors).length) return { errors };
  const given = String(form.get("id") ?? "");
  const id = given && given !== "new" && validId(given) ? given : crypto.randomUUID();
  try {
    await store.saveCategory({ ...value, id });
  } catch (error) {
    console.error("[knowledge] category save failed", error instanceof Error ? error.message : error);
    return { errors: {}, failed: true };
  }
  redirect(`/${lang}/admin/knowledge?category=${encodeURIComponent(id)}`);
}

/** Switch a question or a category on or off from the list. */
export async function toggle(form: FormData) {
  const lang = langOf(form);
  const store = await editableStore(lang);
  if (!store) return;
  const kb = await store.load();
  const id = String(form.get("id") ?? "");
  if (form.get("kind") === "category") {
    const c = kb.categories.find((x) => x.id === id);
    if (c) await store.saveCategory({ ...c, enabled: !c.enabled });
  } else {
    const e = kb.entries.find((x) => x.id === id);
    if (e) await store.saveEntry({ ...e, enabled: !e.enabled, updatedAt: new Date().toISOString() });
  }
  // Stay on the list as it is (search, scroll), showing the new state.
  refresh();
}

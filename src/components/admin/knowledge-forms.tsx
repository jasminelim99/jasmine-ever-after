"use client";

import { useActionState } from "react";
import clsx from "clsx";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { Category, Entry } from "@/lib/assistant/kb/types";
import type { FormState } from "@/app/[lang]/(admin)/admin/knowledge/actions";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { selectChevron } from "@/components/ui/select-chevron";
import { adminControl } from "./ui";

type K = Dictionary["admin"]["kb"];
type Action = (state: FormState, form: FormData) => Promise<FormState>;
const langs = ["en", "zh", "ms"] as const;

function Problem({ k, state }: { k: K; state: FormState }) {
  if (state.readOnly) return <p role="alert" className="rounded-soft bg-[#9a4b41]/[0.07] px-4 py-3 text-[14px] text-[#9a4b41]">{k.form.readOnly}</p>;
  if (state.failed) return <p role="alert" className="rounded-soft bg-[#9a4b41]/[0.07] px-4 py-3 text-[14px] text-[#9a4b41]">{k.form.failed}</p>;
  return null;
}

function Err({ k, state, name }: { k: K; state: FormState; name: string }) {
  const e = state.errors[name];
  return e ? (
    <p id={`${name}-error`} role="alert" className="mt-1.5 text-[13px] text-[#9a4b41]">
      {k.errors[e]}
    </p>
  ) : null;
}

function Label({ htmlFor, children, optional }: { htmlFor: string; children: React.ReactNode; optional?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-medium">
      {children}
      {optional && <span className="ml-2 text-[12px] font-normal text-muted">({optional})</span>}
    </label>
  );
}

function Check({ name, defaultChecked, children }: { name: string; defaultChecked: boolean; children: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4.5 accent-brown" />
      {children}
    </label>
  );
}

function Actions({ k, cancel, pending }: { k: K; cancel: string; pending: boolean }) {
  return (
    <div className="flex flex-wrap gap-3 border-t border-line pt-6">
      <button type="submit" disabled={pending} className={clsx(buttonBase, buttonStyles.solid, "px-8 disabled:opacity-60")}>
        {k.form.save}
      </button>
      <a href={cancel} className={clsx(buttonBase, buttonStyles.outline, "px-7")}>
        {k.form.cancel}
      </a>
    </div>
  );
}

export function EntryForm({ k, locale, entry, categories, action, cancel }: { k: K; locale: Locale; entry: Entry | null; categories: Category[]; action: Action; cancel: string }) {
  const [state, formAction, pending] = useActionState(action, { errors: {} });
  const f = k.form;
  const invalid = (name: string) => (state.errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});
  return (
    <form action={formAction} className="space-y-7 rounded-card border border-line bg-paper p-6 sm:p-9" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="id" value={entry?.id ?? "new"} />
      <Problem k={k} state={state} />
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_8rem]">
        <div>
          <Label htmlFor="categoryId">{f.category}</Label>
          <select id="categoryId" name="categoryId" defaultValue={entry?.categoryId ?? categories[0]?.id} className={`${adminControl} ${selectChevron}`} {...invalid("categoryId")}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name[locale]}
              </option>
            ))}
          </select>
          <Err k={k} state={state} name="categoryId" />
        </div>
        <div>
          <Label htmlFor="sort">{f.sort}</Label>
          <input id="sort" name="sort" inputMode="numeric" defaultValue={entry?.sort ?? 0} className={adminControl} {...invalid("sort")} />
          <Err k={k} state={state} name="sort" />
        </div>
      </div>
      <div className="space-y-1">
        <Check name="enabled" defaultChecked={entry?.enabled ?? true}>{f.enabled}</Check>
        <Check name="showEnquiry" defaultChecked={entry?.showEnquiry ?? false}>{f.showEnquiry}</Check>
      </div>
      {langs.map((l) => (
        <fieldset key={l} className="rounded-soft border border-line p-5" lang={l === "zh" ? "zh-Hans" : l}>
          <legend className="px-2 text-[13px] font-medium tracking-[0.06em] text-muted uppercase">
            {f[l]}
            {l === "ms" && <span className="ml-1 normal-case">({f.optional})</span>}
          </legend>
          <div className="space-y-4">
            <div>
              <Label htmlFor={`question_${l}`}>{f.question}</Label>
              <input id={`question_${l}`} name={`question_${l}`} defaultValue={entry?.question[l] ?? ""} maxLength={300} className={adminControl} {...invalid(`question_${l}`)} />
              <Err k={k} state={state} name={`question_${l}`} />
            </div>
            <div>
              <Label htmlFor={`answer_${l}`}>{f.answer}</Label>
              <textarea id={`answer_${l}`} name={`answer_${l}`} rows={4} defaultValue={entry?.answer[l] ?? ""} maxLength={2000} className={`${adminControl} py-3 leading-relaxed`} {...invalid(`answer_${l}`)} />
              <Err k={k} state={state} name={`answer_${l}`} />
            </div>
          </div>
        </fieldset>
      ))}
      <div>
        <Label htmlFor="keywords">{f.keywords}</Label>
        <p className="mb-2 text-[13px] text-muted">{f.keywordsHint}</p>
        <textarea id="keywords" name="keywords" rows={6} defaultValue={entry?.keywords.join("\n") ?? ""} className={`${adminControl} py-3`} {...invalid("keywords")} />
        <Err k={k} state={state} name="keywords" />
      </div>
      <Actions k={k} cancel={cancel} pending={pending} />
    </form>
  );
}

export function CategoryForm({ k, locale, category, action, cancel }: { k: K; locale: Locale; category: Category | null; action: Action; cancel: string }) {
  const [state, formAction, pending] = useActionState(action, { errors: {} });
  const f = k.form;
  const fields = [
    ["name_en", f.nameEn, category?.name.en, false],
    ["name_zh", f.nameZh, category?.name.zh, false],
    ["name_ms", f.nameMs, category?.name.ms, true],
  ] as const;
  return (
    <form action={formAction} className="space-y-6 rounded-card border border-line bg-paper p-6 sm:p-9" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="id" value={category?.id ?? "new"} />
      <Problem k={k} state={state} />
      {fields.map(([name, label, value, optional]) => (
        <div key={name}>
          <Label htmlFor={name} optional={optional ? f.optional : undefined}>{label}</Label>
          <input id={name} name={name} defaultValue={value ?? ""} maxLength={120} className={adminControl} aria-invalid={!!state.errors[name] || undefined} />
          <Err k={k} state={state} name={name} />
        </div>
      ))}
      <div className="max-w-[8rem]">
        <Label htmlFor="sort">{f.sort}</Label>
        <input id="sort" name="sort" inputMode="numeric" defaultValue={category?.sort ?? 0} className={adminControl} />
        <Err k={k} state={state} name="sort" />
      </div>
      <Check name="enabled" defaultChecked={category?.enabled ?? true}>{f.categoryEnabled}</Check>
      <Actions k={k} cancel={cancel} pending={pending} />
    </form>
  );
}

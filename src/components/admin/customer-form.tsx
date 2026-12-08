"use client";

import { useActionState } from "react";
import clsx from "clsx";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { saveCustomer, type CustomerFormState } from "@/app/[lang]/(admin)/admin/payments/actions";
import { adminControl } from "@/components/admin/ui";
import { selectChevron } from "@/components/ui/select-chevron";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";

export interface CustomerFormValues {
  id?: string;
  enquiryId?: string;
  name: string;
  whatsapp: string;
  email: string;
  packageId: string;
  notes: string;
}

/** Create or edit a customer's details. Status is never set here: it has its own controls. */
export function CustomerForm({
  locale,
  t,
  values,
  packages,
  packageLocked,
}: {
  locale: Locale;
  t: Dictionary["admin"]["pay"];
  values: CustomerFormValues;
  packages: { id: string; label: string }[];
  /** After payment is confirmed the package bought can't be swapped here. */
  packageLocked?: boolean;
}) {
  const [state, action, pending] = useActionState<CustomerFormState, FormData>(saveCustomer, { errors: {} });
  const e = state.errors;
  const err = (k: keyof typeof e) => e[k] && <p role="alert" className="mt-1.5 text-[13px] text-[#9a4b41]">{t.errors[k]}</p>;
  const label = "mb-1.5 block text-[14px] font-medium";
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="lang" value={locale} />
      {values.id && <input type="hidden" name="id" value={values.id} />}
      {values.enquiryId && <input type="hidden" name="enquiryId" value={values.enquiryId} />}
      <div>
        <label htmlFor="c-name" className={label}>{t.fields.name}</label>
        <input id="c-name" name="name" defaultValue={values.name} maxLength={120} required aria-invalid={!!e.name || undefined} className={adminControl} />
        {err("name")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-whatsapp" className={label}>{t.fields.whatsapp}</label>
          <input id="c-whatsapp" name="whatsapp" type="tel" defaultValue={values.whatsapp} required aria-invalid={!!e.whatsapp || undefined} className={clsx(adminControl, "lining-nums")} />
          {err("whatsapp")}
        </div>
        <div>
          <label htmlFor="c-email" className={label}>{t.fields.email}</label>
          <input id="c-email" name="email" type="email" defaultValue={values.email} maxLength={120} aria-invalid={!!e.email || undefined} className={adminControl} />
          {err("email")}
        </div>
      </div>
      <div>
        <label htmlFor="c-package" className={label}>{t.fields.package}</label>
        {packageLocked ? (
          <>
            <input type="hidden" name="packageId" value={values.packageId} />
            <p id="c-package" className={clsx(adminControl, "flex items-center bg-cream text-muted")}>
              {packages.find((p) => p.id === values.packageId)?.label ?? t.fields.noPackage}
            </p>
          </>
        ) : (
          <select id="c-package" name="packageId" defaultValue={values.packageId} className={clsx(adminControl, selectChevron)}>
            <option value="">{t.fields.noPackage}</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        )}
        {err("packageId")}
      </div>
      <div>
        <label htmlFor="c-notes" className={label}>{t.fields.notes}</label>
        <textarea id="c-notes" name="notes" rows={3} defaultValue={values.notes} maxLength={2000} className={clsx(adminControl, "py-3")} />
      </div>
      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={pending} className={`${buttonBase} ${buttonStyles.solid} min-h-11 px-7 text-[14px] disabled:opacity-60`}>
          {values.id ? t.saveDetails : t.create}
        </button>
        {state.failed && <span role="alert" className="text-[13px] text-[#9a4b41]">{t.errors.failed}</span>}
      </div>
    </form>
  );
}

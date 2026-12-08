"use client";

import { useState, type FormEvent } from "react";
import clsx from "clsx";
import { Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { currencySymbol, formatMoney } from "@/lib/format";
import { vendorTotals } from "@/lib/plan/selectors";
import { updatePlan } from "@/lib/plan/store";
import { paymentStatuses, vendorCategories, type PaymentStatus, type Vendor, type VendorCategory } from "@/lib/plan/types";
import { uid } from "@/lib/plan/uid";
import { fill, usePlanner } from "./context";
import { usePlan } from "./hooks";
import { Button, Empty, Field, FormActions, IconButton, Ledger, Modal, MoneyInput, PageHeader, Select, TextArea, TextInput, parseAmount, selectChevron } from "./ui";

const payTone: Record<PaymentStatus, string> = {
  none: "border-line text-muted",
  deposit: "border-taupe text-brown",
  paid: "border-brown/70 bg-brown/[0.06] text-brown",
};

export function VendorsView() {
  const { locale, t } = usePlanner();
  const v = t.app.vendors;
  const c = t.app.common;
  const plan = usePlan();
  const totals = vendorTotals(plan);
  const currency = plan.profile.currency;
  const symbol = currencySymbol(locale, currency);
  const money = (n: number | null) => (n === null ? "—" : formatMoney(n, locale, currency));
  const [editing, setEditing] = useState<Vendor | "new" | null>(null);

  const groups = vendorCategories
    .map((cat) => ({ cat, items: plan.vendors.filter((x) => x.category === cat) }))
    .filter((g) => g.items.length > 0);

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const vendor: Vendor = {
      id: editing && editing !== "new" ? editing.id : uid(),
      name: s("name"),
      category: s("category") as VendorCategory,
      contact: s("contact"),
      phone: s("phone"),
      email: s("email"),
      quote: parseAmount(f.get("quote")),
      agreed: parseAmount(f.get("agreed")),
      payment: s("payment") as PaymentStatus,
      note: s("note"),
    };
    updatePlan((p) => ({
      ...p,
      vendors: p.vendors.some((x) => x.id === vendor.id) ? p.vendors.map((x) => (x.id === vendor.id ? vendor : x)) : [...p.vendors, vendor],
    }));
    setEditing(null);
  };
  const remove = (x: Vendor) => {
    if (window.confirm(fill(c.confirmDelete, { name: x.name }))) updatePlan((p) => ({ ...p, vendors: p.vendors.filter((y) => y.id !== x.id) }));
  };
  const setPayment = (x: Vendor, payment: PaymentStatus) =>
    updatePlan((p) => ({ ...p, vendors: p.vendors.map((y) => (y.id === x.id ? { ...y, payment } : y)) }));

  const current = editing && editing !== "new" ? editing : null;

  return (
    <div>
      <PageHeader
        title={t.features.vendors.title}
        line={v.line}
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus size={17} strokeWidth={1.5} aria-hidden="true" />
            {v.add}
          </Button>
        }
      />
      <Ledger
        items={[
          { label: v.totals.vendors, value: totals.count },
          { label: v.totals.agreed, value: money(totals.agreed) },
          { label: v.totals.paid, value: `${totals.paid} / ${totals.count}` },
        ]}
      />

      {groups.length === 0 ? (
        <div className="mt-12">
          <Empty action={<Button variant="outline" onClick={() => setEditing("new")}>{v.add}</Button>}>{v.empty}</Empty>
        </div>
      ) : (
        <div className="mt-12 space-y-12">
          {groups.map((g) => (
            <section key={g.cat} aria-labelledby={`v-${g.cat}`}>
              <h2 id={`v-${g.cat}`} className="border-b border-brown/20 pb-3 text-h3">
                {v.categories[g.cat]}
              </h2>
              <ul>
                {g.items.map((x) => (
                  <li key={x.id} className="grid gap-x-6 gap-y-3 border-b border-line py-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:items-center">
                    <div className="min-w-0">
                      <p className="text-[18px]">{x.name}</p>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
                        {x.contact && <span>{x.contact}</span>}
                        {x.phone && (
                          <a href={`tel:${x.phone.replace(/\s/g, "")}`} className="ink-link inline-flex items-center gap-1.5">
                            <Phone size={13} strokeWidth={1.5} aria-hidden="true" />
                            {x.phone}
                          </a>
                        )}
                        {x.email && (
                          <a href={`mailto:${x.email}`} className="ink-link inline-flex items-center gap-1.5 break-all">
                            <Mail size={13} strokeWidth={1.5} aria-hidden="true" />
                            {x.email}
                          </a>
                        )}
                      </div>
                      {x.note && <p className="mt-2 text-[14px] text-muted">{x.note}</p>}
                    </div>
                    <dl className="grid grid-cols-2 gap-4 text-[14px] lining-nums tabular-nums">
                      <div>
                        <dt className="text-[12px] text-muted">{v.quote}</dt>
                        <dd>{money(x.quote)}</dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-muted">{v.agreed}</dt>
                        <dd>{money(x.agreed)}</dd>
                      </div>
                    </dl>
                    <div className="flex items-center justify-between gap-2 md:justify-end">
                      <select
                        value={x.payment}
                        onChange={(e) => setPayment(x, e.target.value as PaymentStatus)}
                        aria-label={`${v.payment}: ${x.name}`}
                        className={clsx("min-h-10 rounded-full border bg-paper pl-4 text-[13px]", selectChevron, "bg-position-[right_0.75rem_center]! pr-8!", payTone[x.payment])}
                      >
                        {paymentStatuses.map((s) => (
                          <option key={s} value={s}>
                            {v.statuses[s]}
                          </option>
                        ))}
                      </select>
                      <div className="flex">
                        <IconButton label={`${c.edit} ${x.name}`} onClick={() => setEditing(x)}>
                          <Pencil size={16} strokeWidth={1.5} />
                        </IconButton>
                        <IconButton label={`${c.delete} ${x.name}`} onClick={() => remove(x)}>
                          <Trash2 size={16} strokeWidth={1.5} />
                        </IconButton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={current ? current.name : v.add} closeLabel={c.cancel}>
        <form key={current?.id ?? "new"} onSubmit={save} className="grid gap-5 sm:grid-cols-2">
          <Field label={c.name}>{(id) => <TextInput id={id} name="name" required defaultValue={current?.name} autoFocus />}</Field>
          <Field label={v.category}>
            {(id) => (
              <Select id={id} name="category" defaultValue={current?.category ?? "venue"}>
                {vendorCategories.map((x) => (
                  <option key={x} value={x}>
                    {v.categories[x]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={v.contact} hint={c.optional}>{(id) => <TextInput id={id} name="contact" defaultValue={current?.contact} />}</Field>
          <Field label={v.phone} hint={c.optional}>{(id) => <TextInput id={id} name="phone" type="tel" defaultValue={current?.phone} />}</Field>
          <Field label={v.email} hint={c.optional} className="sm:col-span-2">
            {(id) => <TextInput id={id} name="email" type="email" defaultValue={current?.email} />}
          </Field>
          <Field label={v.quote} hint={c.optional}>{(id) => <MoneyInput id={id} name="quote" prefix={symbol} defaultValue={current?.quote ?? ""} />}</Field>
          <Field label={v.agreed} hint={c.optional}>{(id) => <MoneyInput id={id} name="agreed" prefix={symbol} defaultValue={current?.agreed ?? ""} />}</Field>
          <Field label={v.payment} className="sm:col-span-2">
            {(id) => (
              <Select id={id} name="payment" defaultValue={current?.payment ?? "none"}>
                {paymentStatuses.map((s) => (
                  <option key={s} value={s}>
                    {v.statuses[s]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={c.notes} hint={c.optional} className="sm:col-span-2">
            {(id) => <TextArea id={id} name="note" defaultValue={current?.note} />}
          </Field>
          <div className="sm:col-span-2">
            <FormActions cancel={c.cancel} save={c.save} onCancel={() => setEditing(null)} />
          </div>
        </form>
      </Modal>
    </div>
  );
}

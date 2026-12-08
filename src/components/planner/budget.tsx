"use client";

import { useState, type FormEvent } from "react";
import clsx from "clsx";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { currencySymbol, formatMoney } from "@/lib/format";
import { budgetTotals } from "@/lib/plan/selectors";
import { updatePlan } from "@/lib/plan/store";
import { budgetCategories, type BudgetCategory, type BudgetItem } from "@/lib/plan/types";
import { uid } from "@/lib/plan/uid";
import { fill, usePlanner } from "./context";
import { usePlan } from "./hooks";
import { Button, Empty, Field, FormActions, IconButton, Ledger, Modal, MoneyInput, PageHeader, Select, TextArea, TextInput, parseAmount } from "./ui";

const tones = ["#51443b", "#7b6b5e", "#9d8878", "#b9a592", "#cdbba8", "#8a7465", "#a99482", "#6a5a4e"];

export function BudgetView() {
  const { locale, t } = usePlanner();
  const b = t.app.budget;
  const c = t.app.common;
  const plan = usePlan();
  const totals = budgetTotals(plan);
  const money = (n: number | null) => (n === null ? "—" : formatMoney(n, locale, plan.profile.currency));
  const symbol = currencySymbol(locale, plan.profile.currency);
  const [editing, setEditing] = useState<BudgetItem | "new" | null>(null);
  const [editTotal, setEditTotal] = useState(false);

  const byCategory = budgetCategories
    .map((cat) => ({ cat, items: plan.budget.filter((i) => i.category === cat) }))
    .filter((g) => g.items.length > 0)
    .map((g) => ({ ...g, committed: g.items.reduce((s, i) => s + (i.actual ?? i.estimated ?? 0), 0) }));
  const barBase = Math.max(totals.total ?? 0, totals.committed);

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const item: BudgetItem = {
      id: editing && editing !== "new" ? editing.id : uid(),
      name: String(f.get("name") ?? "").trim(),
      category: String(f.get("category")) as BudgetCategory,
      estimated: parseAmount(f.get("estimated")),
      actual: parseAmount(f.get("actual")),
      paid: parseAmount(f.get("paid")),
      note: String(f.get("note") ?? "").trim(),
    };
    updatePlan((p) => ({
      ...p,
      budget: editing === "new" ? [...p.budget, item] : p.budget.map((x) => (x.id === item.id ? item : x)),
    }));
    setEditing(null);
  };

  const remove = (item: BudgetItem) => {
    if (window.confirm(fill(c.confirmDelete, { name: item.name }))) {
      updatePlan((p) => ({ ...p, budget: p.budget.filter((x) => x.id !== item.id) }));
    }
  };

  const current = editing && editing !== "new" ? editing : null;

  return (
    <div>
      <PageHeader
        title={t.features.budget.title}
        line={b.line}
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus size={17} strokeWidth={1.5} aria-hidden="true" />
            {b.add}
          </Button>
        }
      />

      <Ledger
        items={[
          {
            label: b.total,
            value: (
              <button type="button" onClick={() => setEditTotal(true)} className="group inline-flex items-center gap-2 text-left" aria-label={b.editTotal}>
                {money(totals.total)}
                <Pencil size={15} strokeWidth={1.5} className="text-muted opacity-60 group-hover:opacity-100" aria-hidden="true" />
              </button>
            ),
          },
          { label: b.estimated, value: money(totals.estimated) },
          { label: b.actual, value: money(totals.actual) },
          { label: b.paid, value: money(totals.paid) },
          { label: b.remaining, value: money(totals.remaining), hint: b.remainingHint, tone: (totals.remaining ?? 0) < 0 ? "warn" : undefined },
        ]}
      />

      {byCategory.length > 0 && barBase > 0 && (
        <div className="mt-10">
          <div className="flex h-3 overflow-hidden rounded-full bg-beige" role="img" aria-label={byCategory.map((g) => `${b.categories[g.cat]} ${money(g.committed)}`).join(", ")}>
            {byCategory.map((g, i) => (
              <div key={g.cat} style={{ width: `${(g.committed / barBase) * 100}%`, background: tones[i % tones.length] }} className="h-full border-r border-paper last:border-0" />
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted">
            {byCategory.map((g, i) => (
              <li key={g.cat} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: tones[i % tones.length] }} />
                {b.categories[g.cat]} <span className="text-brown lining-nums tabular-nums">{money(g.committed)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-14 space-y-12">
        {byCategory.length === 0 && <Empty action={<Button variant="outline" onClick={() => setEditing("new")}>{b.add}</Button>}>{b.empty}</Empty>}
        {byCategory.map((g) => (
          <section key={g.cat}>
            <div className="flex items-baseline justify-between gap-4 border-b border-brown/20 pb-3">
              <h2 className="text-[28px] leading-tight">{b.categories[g.cat]}</h2>
              <p className="text-[15px] text-muted lining-nums tabular-nums">{money(g.committed)}</p>
            </div>
            <div className="hidden grid-cols-[minmax(0,1fr)_130px_130px_130px_88px] gap-4 py-3 text-[12px] text-muted md:grid">
              <span>{b.item}</span>
              <span className="text-right">{b.estimated}</span>
              <span className="text-right">{b.actual}</span>
              <span className="text-right">{b.paid}</span>
              <span />
            </div>
            <ul>
              {g.items.map((item) => (
                <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-line py-4 md:grid-cols-[minmax(0,1fr)_130px_130px_130px_88px]">
                  <div className="min-w-0">
                    <p className="text-[16px]">{item.name}</p>
                    {item.note && <p className="mt-0.5 truncate text-[13px] text-muted">{item.note}</p>}
                  </div>
                  <div className="col-start-1 row-start-2 flex gap-4 text-[13px] text-muted md:contents md:text-[15px] md:text-brown">
                    <span className="lining-nums tabular-nums md:text-right"><span className="md:hidden">{b.estimated} </span>{money(item.estimated)}</span>
                    <span className="lining-nums tabular-nums md:text-right"><span className="md:hidden">{b.actual} </span>{money(item.actual)}</span>
                    <span className={clsx("lining-nums tabular-nums md:text-right", item.paid && item.actual && item.paid >= item.actual && "md:text-muted")}>
                      <span className="md:hidden">{b.paid} </span>
                      {money(item.paid)}
                    </span>
                  </div>
                  <div className="row-span-2 flex justify-end md:row-span-1">
                    <IconButton label={`${c.edit} ${item.name}`} onClick={() => setEditing(item)}>
                      <Pencil size={16} strokeWidth={1.5} />
                    </IconButton>
                    <IconButton label={`${c.delete} ${item.name}`} onClick={() => remove(item)}>
                      <Trash2 size={16} strokeWidth={1.5} />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={current ? current.name : b.add} closeLabel={c.cancel}>
        <form key={current?.id ?? "new"} onSubmit={save} className="grid gap-5 sm:grid-cols-2">
          <Field label={b.item} className="sm:col-span-2">
            {(id) => <TextInput id={id} name="name" required defaultValue={current?.name} autoFocus />}
          </Field>
          <Field label={b.category} className="sm:col-span-2">
            {(id) => (
              <Select id={id} name="category" defaultValue={current?.category ?? "venue"}>
                {budgetCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {b.categories[cat]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={b.estimated}>{(id) => <MoneyInput id={id} name="estimated" prefix={symbol} defaultValue={current?.estimated ?? ""} />}</Field>
          <Field label={b.actual}>{(id) => <MoneyInput id={id} name="actual" prefix={symbol} defaultValue={current?.actual ?? ""} />}</Field>
          <Field label={b.paid}>{(id) => <MoneyInput id={id} name="paid" prefix={symbol} defaultValue={current?.paid ?? ""} />}</Field>
          <Field label={c.notes} hint={c.optional} className="sm:col-span-2">
            {(id) => <TextArea id={id} name="note" defaultValue={current?.note} />}
          </Field>
          <div className="sm:col-span-2">
            <FormActions cancel={c.cancel} save={c.save} onCancel={() => setEditing(null)} />
          </div>
        </form>
      </Modal>

      <Modal open={editTotal} onClose={() => setEditTotal(false)} title={b.editTotal} closeLabel={c.cancel}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = parseAmount(new FormData(e.currentTarget).get("total"));
            updatePlan((p) => ({ ...p, profile: { ...p.profile, totalBudget: v } }));
            setEditTotal(false);
          }}
        >
          <Field label={b.total}>{(id) => <MoneyInput id={id} name="total" prefix={symbol} defaultValue={totals.total ?? ""} autoFocus />}</Field>
          <FormActions cancel={c.cancel} save={c.save} onCancel={() => setEditTotal(false)} />
        </form>
      </Modal>
    </div>
  );
}

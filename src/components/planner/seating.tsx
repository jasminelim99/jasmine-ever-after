"use client";

import { useState, type FormEvent } from "react";
import clsx from "clsx";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { seatingCounts } from "@/lib/plan/selectors";
import { updatePlan } from "@/lib/plan/store";
import type { Table } from "@/lib/plan/types";
import { uid } from "@/lib/plan/uid";
import { fill, usePlanner } from "./context";
import { useLabels, usePlan } from "./hooks";
import { Button, Empty, Field, FormActions, IconButton, Ledger, Modal, PageHeader, Select, TextInput } from "./ui";

export function SeatingView() {
  const { t } = usePlanner();
  const s = t.app.seating;
  const c = t.app.common;
  const plan = usePlan();
  const { tableName } = useLabels();
  const counts = seatingCounts(plan);
  const [editing, setEditing] = useState<{ table: Table; index: number } | "new" | null>(null);

  const attending = plan.guests.filter((g) => g.status === "confirmed").sort((a, b) => a.name.localeCompare(b.name));
  const tableIds = new Set(plan.tables.map((x) => x.id));
  const unseated = attending.filter((g) => !g.tableId || !tableIds.has(g.tableId));

  const seat = (guestId: string, tableId: string | null) =>
    updatePlan((p) => ({ ...p, guests: p.guests.map((g) => (g.id === guestId ? { ...g, tableId } : g)) }));

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const seats = Math.min(30, Math.max(1, Math.round(Number(f.get("seats")) || 10)));
    if (editing && editing !== "new") {
      const id = editing.table.id;
      // A default name ("Table 3") stays empty so it follows the language.
      const keepDefault = !editing.table.name && name === tableName(editing.table, editing.index);
      updatePlan((p) => ({ ...p, tables: p.tables.map((x) => (x.id === id ? { ...x, name: keepDefault ? "" : name, seats } : x)) }));
    } else {
      updatePlan((p) => ({ ...p, tables: [...p.tables, { id: uid(), name, seats }] }));
    }
    setEditing(null);
  };
  const remove = (table: Table, index: number) => {
    const label = tableName(table, index);
    if (!window.confirm(`${fill(c.confirmDelete, { name: label })}\n${s.deleteHint}`)) return;
    updatePlan((p) => ({
      ...p,
      tables: p.tables.filter((x) => x.id !== table.id),
      guests: p.guests.map((g) => (g.tableId === table.id ? { ...g, tableId: null } : g)),
    }));
  };

  const current = editing && editing !== "new" ? editing : null;

  return (
    <div>
      <PageHeader
        title={t.features.seating.title}
        line={s.line}
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus size={17} strokeWidth={1.5} aria-hidden="true" />
            {s.addTable}
          </Button>
        }
      />
      <Ledger
        items={[
          { label: t.app.guests.summary.confirmed, value: counts.attending },
          { label: s.unseated, value: unseated.length, tone: unseated.length > 0 && plan.tables.length > 0 ? "warn" : undefined },
          { label: s.seats, value: counts.seats },
        ]}
      />

      {plan.tables.length === 0 ? (
        <div className="mt-12">
          <Empty action={<Button variant="outline" onClick={() => setEditing("new")}>{s.addTable}</Button>}>{s.empty}</Empty>
        </div>
      ) : (
        <div className="mt-12 grid gap-x-8 gap-y-12 lg:grid-cols-[minmax(0,1fr)_300px]">
          <ul className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
            {plan.tables.map((table, index) => {
              const name = tableName(table, index);
              const guests = attending.filter((g) => g.tableId === table.id);
              const full = guests.length >= table.seats;
              return (
                <li key={table.id} className="rounded-card border border-line bg-paper p-6">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-h3 leading-tight">{name}</h2>
                      <p className="mt-1 text-[13px] text-muted lining-nums">{fill(s.seated, { n: guests.length, total: table.seats })}</p>
                    </div>
                    <div className="-mr-2 flex">
                      <IconButton label={`${c.edit} ${name}`} onClick={() => setEditing({ table, index })}>
                        <Pencil size={16} strokeWidth={1.5} />
                      </IconButton>
                      <IconButton label={`${c.delete} ${name}`} onClick={() => remove(table, index)}>
                        <Trash2 size={16} strokeWidth={1.5} />
                      </IconButton>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5" aria-hidden="true">
                    {Array.from({ length: table.seats }, (_, i) => (
                      <span key={i} className={clsx("size-2.5 rounded-full", i < guests.length ? "bg-brown" : "border border-taupe")} />
                    ))}
                  </div>
                  <ul className="mt-5 border-t border-line">
                    {guests.map((g) => (
                      <li key={g.id} className="flex items-center justify-between gap-2 border-b border-line py-1.5 text-[15px]">
                        <span className="min-w-0 truncate">{g.name}</span>
                        <IconButton label={fill(s.remove, { name: g.name })} onClick={() => seat(g.id, null)} className="size-9">
                          <X size={15} strokeWidth={1.5} />
                        </IconButton>
                      </li>
                    ))}
                  </ul>
                  {full ? (
                    <p className="mt-4 text-[13px] text-muted">{s.full}</p>
                  ) : unseated.length > 0 ? (
                    <Select
                      value=""
                      onChange={(e) => e.target.value && seat(e.target.value, table.id)}
                      aria-label={`${s.assign}: ${name}`}
                      className="mt-4 min-h-11 text-[14px]"
                    >
                      <option value="">{s.assign}</option>
                      {unseated.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </Select>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <aside className="lg:sticky lg:top-8 lg:self-start">
            <h2 className="border-b border-brown/20 pb-3 text-h3">{s.unseated}</h2>
            {attending.length === 0 ? (
              <p className="mt-4 text-[15px] text-muted">{s.noGuests}</p>
            ) : unseated.length === 0 ? (
              <p className="mt-4 text-[15px] text-muted">{s.allSeated}</p>
            ) : (
              <ul>
                {unseated.map((g) => (
                  <li key={g.id} className="border-b border-line py-3 text-[15px]">
                    {g.name}
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={current ? tableName(current.table, current.index) : s.addTable} closeLabel={c.cancel}>
        <form key={current?.table.id ?? "new"} onSubmit={save} className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_140px]">
          <Field label={s.tableName} hint={c.optional}>
            {(id) => (
              <TextInput
                id={id}
                name="name"
                defaultValue={current ? tableName(current.table, current.index) : ""}
                placeholder={fill(s.defaultName, { n: plan.tables.length + 1 })}
                autoFocus
              />
            )}
          </Field>
          <Field label={s.seats}>{(id) => <TextInput id={id} name="seats" type="number" min={1} max={30} required defaultValue={current?.table.seats ?? 10} />}</Field>
          <div className="sm:col-span-2">
            <FormActions cancel={c.cancel} save={c.save} onCancel={() => setEditing(null)} />
          </div>
        </form>
      </Modal>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import clsx from "clsx";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { guestCounts } from "@/lib/plan/selectors";
import { updatePlan } from "@/lib/plan/store";
import { diets, guestGroups, guestStatuses, type Diet, type Guest, type GuestGroup, type GuestStatus, type Plan } from "@/lib/plan/types";
import { uid } from "@/lib/plan/uid";
import { fill, usePlanner } from "./context";
import { useLabels, usePlan } from "./hooks";
import { Button, Empty, Field, FormActions, IconButton, Ledger, Modal, PageHeader, Select, TextArea, TextInput, selectChevron } from "./ui";

/** Only guests who are attending keep a seat. */
function withStatus(p: Plan, id: string, status: GuestStatus): Plan {
  return { ...p, guests: p.guests.map((g) => (g.id === id ? { ...g, status, tableId: status === "confirmed" ? g.tableId : null } : g)) };
}

const statusTone: Record<GuestStatus, string> = {
  notInvited: "border-line text-muted",
  invited: "border-taupe text-brown",
  confirmed: "border-brown/70 bg-brown/[0.06] text-brown",
  declined: "border-line text-muted line-through decoration-taupe",
};

export function GuestsView() {
  const { t } = usePlanner();
  const g = t.app.guests;
  const c = t.app.common;
  const plan = usePlan();
  const { tableName } = useLabels();
  const counts = guestCounts(plan);
  const [editing, setEditing] = useState<Guest | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<GuestStatus | "all">("all");
  const [group, setGroup] = useState<GuestGroup | "all">("all");

  const tables = new Map(plan.tables.map((tb, i) => [tb.id, tableName(tb, i)]));
  const q = query.trim().toLowerCase();
  const shown = plan.guests
    .filter((x) => (status === "all" || x.status === status) && (group === "all" || x.group === group))
    .filter((x) => !q || x.name.toLowerCase().includes(q) || x.note.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
  const dietCounts = diets
    .filter((d) => d !== "none")
    .map((d) => ({ d, n: plan.guests.filter((x) => x.diet === d && x.status !== "declined").length }))
    .filter((x) => x.n > 0);

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const st = String(f.get("status")) as GuestStatus;
    const prev = editing && editing !== "new" ? editing : null;
    const guest: Guest = {
      id: prev?.id ?? uid(),
      name: String(f.get("name") ?? "").trim(),
      group: String(f.get("group")) as GuestGroup,
      status: st,
      diet: String(f.get("diet")) as Diet,
      note: String(f.get("note") ?? "").trim(),
      tableId: st === "confirmed" ? (prev?.tableId ?? null) : null,
    };
    updatePlan((p) => ({ ...p, guests: prev ? p.guests.map((x) => (x.id === guest.id ? guest : x)) : [...p.guests, guest] }));
    setEditing(null);
  };

  const remove = (x: Guest) => {
    if (window.confirm(fill(c.confirmDelete, { name: x.name }))) updatePlan((p) => ({ ...p, guests: p.guests.filter((y) => y.id !== x.id) }));
  };

  const current = editing && editing !== "new" ? editing : null;
  const filters: (GuestStatus | "all")[] = ["all", "confirmed", "invited", "declined", "notInvited"];

  return (
    <div>
      <PageHeader
        title={t.features.guests.title}
        line={g.line}
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus size={17} strokeWidth={1.5} aria-hidden="true" />
            {g.add}
          </Button>
        }
      />

      <Ledger
        items={[
          { label: g.summary.total, value: counts.total },
          { label: g.summary.confirmed, value: counts.confirmed },
          { label: g.summary.pending, value: counts.invited },
          { label: g.summary.declined, value: counts.declined },
        ]}
      />
      {dietCounts.length > 0 && (
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-muted">
          <span className="text-brown">{g.dietary}</span>
          {dietCounts.map(({ d, n }) => (
            <span key={d}>
              {g.diets[d]} <span className="text-brown lining-nums tabular-nums">{n}</span>
            </span>
          ))}
        </p>
      )}

      {plan.guests.length === 0 ? (
        <div className="mt-12">
          <Empty action={<Button variant="outline" onClick={() => setEditing("new")}>{g.add}</Button>}>{g.empty}</Empty>
        </div>
      ) : (
        <>
          <div className="mt-12 flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search size={17} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <TextInput type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={g.searchPlaceholder} aria-label={c.search} className="pl-11" />
            </div>
            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label={g.rsvp}>
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={status === f}
                  onClick={() => setStatus(f)}
                  className={clsx(
                    "min-h-11 shrink-0 rounded-full border px-4 text-[14px] transition-colors",
                    status === f ? "border-brown bg-brown text-ivory" : "border-line bg-paper text-muted hover:text-brown",
                  )}
                >
                  {f === "all" ? c.all : g.statuses[f]}
                </button>
              ))}
            </div>
            <Select value={group} onChange={(e) => setGroup(e.target.value as GuestGroup | "all")} aria-label={g.group} className="w-full sm:ml-auto sm:w-44">
              <option value="all">{`${g.group}: ${c.all}`}</option>
              {guestGroups.map((x) => (
                <option key={x} value={x}>
                  {g.groups[x]}
                </option>
              ))}
            </Select>
          </div>

          <div className="mt-6 hidden grid-cols-[minmax(0,1.4fr)_110px_170px_minmax(0,1fr)_110px_88px] gap-4 border-b border-brown/20 pb-3 text-[12px] text-muted lg:grid">
            <span>{c.name}</span>
            <span>{g.group}</span>
            <span>{g.rsvp}</span>
            <span>{g.dietary}</span>
            <span>{g.table}</span>
            <span />
          </div>
          {shown.length === 0 ? (
            <p className="py-12 text-center text-muted">{c.noResults}</p>
          ) : (
            <ul className="max-lg:mt-4 max-lg:border-t max-lg:border-line">
              {shown.map((x) => (
                <li
                  key={x.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-line py-4 lg:grid-cols-[minmax(0,1.4fr)_110px_170px_minmax(0,1fr)_110px_88px]"
                >
                  <div className="min-w-0">
                    <p className="text-[16px]">{x.name}</p>
                    {x.note && <p className="truncate text-[13px] text-muted">{x.note}</p>}
                  </div>
                  <span className="hidden text-[14px] text-muted lg:block">{g.groups[x.group]}</span>
                  <div className="col-start-1 flex flex-wrap items-center gap-x-3 gap-y-1 lg:contents">
                    <select
                      value={x.status}
                      onChange={(e) => updatePlan((p) => withStatus(p, x.id, e.target.value as GuestStatus))}
                      aria-label={`${g.rsvp}: ${x.name}`}
                      className={clsx("min-h-10 w-fit rounded-full border bg-paper pl-4 text-[13px]", selectChevron, "bg-position-[right_0.75rem_center]! pr-8!", statusTone[x.status])}
                    >
                      {guestStatuses.map((s) => (
                        <option key={s} value={s}>
                          {g.statuses[s]}
                        </option>
                      ))}
                    </select>
                    <span className="text-[13px] text-muted lg:text-[14px]">
                      <span className="lg:hidden">{g.groups[x.group]} · </span>
                      {x.diet === "none" ? <span className="lg:opacity-60">{g.diets.none}</span> : g.diets[x.diet]}
                    </span>
                    <span className="text-[13px] text-muted lg:text-[14px]">{x.tableId && tables.get(x.tableId) ? tables.get(x.tableId) : <span className="lg:opacity-60">{g.noTable}</span>}</span>
                  </div>
                  <div className="col-start-2 row-span-2 row-start-1 flex justify-end lg:col-start-auto lg:row-span-1 lg:row-start-auto">
                    <IconButton label={`${c.edit} ${x.name}`} onClick={() => setEditing(x)}>
                      <Pencil size={16} strokeWidth={1.5} />
                    </IconButton>
                    <IconButton label={`${c.delete} ${x.name}`} onClick={() => remove(x)}>
                      <Trash2 size={16} strokeWidth={1.5} />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={current ? current.name : g.add} closeLabel={c.cancel}>
        <form key={current?.id ?? "new"} onSubmit={save} className="grid gap-5 sm:grid-cols-2">
          <Field label={c.name} className="sm:col-span-2">
            {(id) => <TextInput id={id} name="name" required defaultValue={current?.name} autoFocus />}
          </Field>
          <Field label={g.group}>
            {(id) => (
              <Select id={id} name="group" defaultValue={current?.group ?? "family"}>
                {guestGroups.map((x) => (
                  <option key={x} value={x}>
                    {g.groups[x]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={g.rsvp}>
            {(id) => (
              <Select id={id} name="status" defaultValue={current?.status ?? "notInvited"}>
                {guestStatuses.map((s) => (
                  <option key={s} value={s}>
                    {g.statuses[s]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={g.dietary} className="sm:col-span-2">
            {(id) => (
              <Select id={id} name="diet" defaultValue={current?.diet ?? "none"}>
                {diets.map((d) => (
                  <option key={d} value={d}>
                    {g.diets[d]}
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

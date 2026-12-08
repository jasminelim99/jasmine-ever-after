"use client";

import { useState, type FormEvent } from "react";
import clsx from "clsx";
import { Check, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { formatMediumDate, formatMonthYear } from "@/lib/format";
import { dayDiff, parseISODate } from "@/lib/plan/dates";
import { taskProgress } from "@/lib/plan/selectors";
import { updatePlan } from "@/lib/plan/store";
import { suggestedTasks } from "@/lib/plan/templates";
import type { Task } from "@/lib/plan/types";
import { uid } from "@/lib/plan/uid";
import { fill, usePlanner } from "./context";
import { useLabels, usePlan, useToday } from "./hooks";
import { Button, Empty, Field, FormActions, IconButton, Ledger, Modal, PageHeader, TextInput } from "./ui";

type Filter = "open" | "done" | "all";

export function ChecklistView() {
  const { locale, t } = usePlanner();
  const k = t.app.checklist;
  const c = t.app.common;
  const plan = usePlan();
  const today = useToday();
  const { taskTitle } = useLabels();
  const [filter, setFilter] = useState<Filter>("open");
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const progress = taskProgress(plan);

  const used = new Set(plan.tasks.map((x) => x.template).filter((x): x is string => Boolean(x)));
  const missing = suggestedTasks(plan.profile.date, today, used);
  const overdueCount = plan.tasks.filter((x) => {
    const d = parseISODate(x.due);
    return !x.done && d && dayDiff(today, d) < 0;
  }).length;

  const shown = plan.tasks
    .filter((x) => (filter === "all" ? true : filter === "done" ? x.done : !x.done))
    .sort((a, b) => (a.due && b.due ? a.due.localeCompare(b.due) : a.due ? -1 : b.due ? 1 : 0));
  const groups: { key: string; label: string; tasks: Task[] }[] = [];
  for (const x of shown) {
    const d = parseISODate(x.due);
    const key = x.due ? x.due.slice(0, 7) : "none";
    let g = groups.find((y) => y.key === key);
    if (!g) groups.push((g = { key, label: d ? formatMonthYear(d, locale) : k.noDate, tasks: [] }));
    g.tasks.push(x);
  }

  const toggle = (x: Task) => updatePlan((p) => ({ ...p, tasks: p.tasks.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)) }));
  const remove = (x: Task) => {
    if (window.confirm(fill(c.confirmDelete, { name: taskTitle(x) }))) updatePlan((p) => ({ ...p, tasks: p.tasks.filter((y) => y.id !== x.id) }));
  };
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const title = String(f.get("title") ?? "").trim();
    const due = String(f.get("due") ?? "") || null;
    const prev = editing && editing !== "new" ? editing : null;
    if (prev) {
      // Keep a template's translated title unless the couple actually changed the words.
      const keepTemplate = prev.template && !prev.title && title === taskTitle(prev);
      updatePlan((p) => ({ ...p, tasks: p.tasks.map((y) => (y.id === prev.id ? { ...y, title: keepTemplate ? "" : title, template: keepTemplate ? y.template : undefined, due } : y)) }));
    } else {
      updatePlan((p) => ({ ...p, tasks: [...p.tasks, { id: uid(), title, due, done: false }] }));
    }
    setEditing(null);
  };
  const addSuggested = () => updatePlan((p) => ({ ...p, tasks: [...p.tasks, ...missing] }));

  const current = editing && editing !== "new" ? editing : null;

  return (
    <div>
      <PageHeader
        title={t.features.checklist.title}
        line={k.line}
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus size={17} strokeWidth={1.5} aria-hidden="true" />
            {k.add}
          </Button>
        }
      />

      <Ledger
        items={[
          { label: k.filters.done, value: `${progress.done} / ${progress.total}` },
          { label: k.filters.open, value: progress.total - progress.done },
          { label: k.overdue, value: overdueCount, tone: overdueCount > 0 ? "warn" : undefined },
        ]}
      />
      <div className="mt-6 h-px w-full bg-line" aria-hidden="true">
        <div className="h-px bg-brown transition-[width] duration-700" style={{ width: `${progress.percent}%` }} />
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2" role="group" aria-label={k.task}>
          {(["open", "done", "all"] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={clsx(
                "min-h-11 rounded-full border px-5 text-[14px] transition-colors",
                filter === f ? "border-brown bg-brown text-ivory" : "border-line bg-paper text-muted hover:text-brown",
              )}
            >
              {k.filters[f]}
            </button>
          ))}
        </div>
        {missing.length > 0 && (
          <Button variant="outline" size="sm" onClick={addSuggested}>
            <Sparkles size={15} strokeWidth={1.5} aria-hidden="true" />
            {k.addSuggested} ({missing.length})
          </Button>
        )}
      </div>

      {groups.length === 0 ? (
        <div className="mt-10">
          <Empty>{k.empty}</Empty>
        </div>
      ) : (
        <div className="mt-6 space-y-12">
          {groups.map((g) => (
            <section key={g.key} aria-labelledby={`m-${g.key}`}>
              <h2 id={`m-${g.key}`} className="border-b border-brown/20 pb-3 text-h3">
                {g.label}
              </h2>
              <ul>
                {g.tasks.map((x) => {
                  const d = parseISODate(x.due);
                  const overdue = !x.done && d !== null && dayDiff(today, d) < 0;
                  const title = taskTitle(x);
                  return (
                    <li key={x.id} className="flex items-center gap-4 border-b border-line py-3">
                      <button
                        type="button"
                        onClick={() => toggle(x)}
                        aria-label={fill(x.done ? k.markOpen : k.markDone, { name: title })}
                        aria-pressed={x.done}
                        className="flex size-11 shrink-0 items-center justify-center rounded-full"
                      >
                        <span
                          className={clsx(
                            "flex size-6 items-center justify-center rounded-full border transition-colors",
                            x.done ? "border-brown bg-brown text-ivory" : "border-taupe bg-paper",
                          )}
                        >
                          {x.done && <Check size={14} strokeWidth={2} />}
                        </span>
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={clsx("text-[16px]", x.done && "text-muted line-through decoration-taupe")}>{title}</p>
                        {d && (
                          <p className={clsx("text-[13px] lining-nums", overdue ? "text-[#9a4b41]" : "text-muted")}>
                            {formatMediumDate(d, locale)}
                            {overdue && ` · ${k.overdue}`}
                          </p>
                        )}
                      </div>
                      <IconButton label={`${c.edit} ${title}`} onClick={() => setEditing(x)}>
                        <Pencil size={16} strokeWidth={1.5} />
                      </IconButton>
                      <IconButton label={`${c.delete} ${title}`} onClick={() => remove(x)}>
                        <Trash2 size={16} strokeWidth={1.5} />
                      </IconButton>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={current ? taskTitle(current) : k.add} closeLabel={c.cancel}>
        <form key={current?.id ?? "new"} onSubmit={save} className="grid gap-5">
          <Field label={k.task}>{(id) => <TextInput id={id} name="title" required defaultValue={current ? taskTitle(current) : ""} autoFocus />}</Field>
          <Field label={k.due} hint={c.optional}>
            {(id) => <TextInput id={id} name="due" type="date" defaultValue={current?.due ?? ""} />}
          </Field>
          <FormActions cancel={c.cancel} save={c.save} onCancel={() => setEditing(null)} />
        </form>
      </Modal>
    </div>
  );
}

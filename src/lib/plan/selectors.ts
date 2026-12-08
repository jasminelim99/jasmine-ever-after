import { dayDiff, parseISODate } from "./dates";
import type { Plan, Task } from "./types";

export function countdown(plan: Plan, today: Date): { kind: "none" } | { kind: "future"; days: number } | { kind: "today" } | { kind: "past" } {
  const d = parseISODate(plan.profile.date);
  if (!d) return { kind: "none" };
  const days = dayDiff(today, d);
  if (days > 0) return { kind: "future", days };
  if (days === 0) return { kind: "today" };
  return { kind: "past" };
}

export function taskProgress(plan: Plan) {
  const total = plan.tasks.length;
  const done = plan.tasks.filter((t) => t.done).length;
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
}

/** Open tasks, soonest first; undated tasks come last. */
export function upcomingTasks(plan: Plan, today: Date, limit = 5): (Task & { overdue: boolean })[] {
  return plan.tasks
    .filter((t) => !t.done)
    .map((t) => {
      const due = parseISODate(t.due);
      return { ...t, overdue: due ? dayDiff(today, due) < 0 : false };
    })
    .sort((a, b) => {
      if (a.due && b.due) return a.due.localeCompare(b.due);
      if (a.due) return -1;
      if (b.due) return 1;
      return 0;
    })
    .slice(0, limit);
}

export function budgetTotals(plan: Plan) {
  const sum = (k: "estimated" | "actual" | "paid") => plan.budget.reduce((s, i) => s + (i[k] ?? 0), 0);
  const estimated = sum("estimated");
  const actual = sum("actual");
  const paid = sum("paid");
  const total = plan.profile.totalBudget;
  // What's committed: the actual cost where known, otherwise the estimate.
  const committed = plan.budget.reduce((s, i) => s + (i.actual ?? i.estimated ?? 0), 0);
  return { total, estimated, actual, paid, committed, remaining: total === null ? null : total - actual };
}

export function guestCounts(plan: Plan) {
  const by = (s: string) => plan.guests.filter((g) => g.status === s).length;
  return {
    total: plan.guests.length,
    notInvited: by("notInvited"),
    invited: by("invited"),
    confirmed: by("confirmed"),
    declined: by("declined"),
  };
}

export function seatingCounts(plan: Plan) {
  const attending = plan.guests.filter((g) => g.status === "confirmed");
  const tableIds = new Set(plan.tables.map((t) => t.id));
  const seated = attending.filter((g) => g.tableId && tableIds.has(g.tableId)).length;
  const seats = plan.tables.reduce((s, t) => s + t.seats, 0);
  return { attending: attending.length, seated, seats };
}

export function vendorTotals(plan: Plan) {
  return {
    count: plan.vendors.length,
    booked: plan.vendors.filter((v) => v.payment !== "none").length,
    paid: plan.vendors.filter((v) => v.payment === "paid").length,
    agreed: plan.vendors.reduce((s, v) => s + (v.agreed ?? 0), 0),
  };
}

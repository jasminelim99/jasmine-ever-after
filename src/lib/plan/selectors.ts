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

/** How far along the planning journey is: from the day the plan was created to the wedding. */
export function journey(plan: Plan, today: Date): { start: Date; end: Date; percent: number } | null {
  const end = parseISODate(plan.profile.date);
  const created = new Date(plan.createdAt);
  if (!end || Number.isNaN(created.getTime())) return null;
  const start = new Date(created.getFullYear(), created.getMonth(), created.getDate());
  const total = dayDiff(start, end);
  if (total <= 0) return null;
  const percent = Math.round(Math.min(1, Math.max(0, dayDiff(start, today) / total)) * 100);
  return { start, end, percent };
}

export type TimelineMonth = { key: string; date: Date; total: number; done: number; overdue: number; wedding: boolean };

/**
 * Tasks grouped by month, from this month to the wedding month (at most 24 months).
 * Unfinished tasks from earlier months are counted as overdue in the current month.
 */
export function monthlyTimeline(plan: Plan, today: Date): TimelineMonth[] {
  const wedding = parseISODate(plan.profile.date);
  if (!wedding || dayDiff(today, wedding) < 0) return [];
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const span = Math.min(24, (wedding.getFullYear() - first.getFullYear()) * 12 + wedding.getMonth() - first.getMonth());
  const months: TimelineMonth[] = Array.from({ length: span + 1 }, (_, i) => {
    const date = new Date(first.getFullYear(), first.getMonth() + i, 1);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, date, total: 0, done: 0, overdue: 0, wedding: i === span };
  });
  for (const t of plan.tasks) {
    const due = parseISODate(t.due);
    if (!due) continue;
    const idx = (due.getFullYear() - first.getFullYear()) * 12 + due.getMonth() - first.getMonth();
    if (idx < 0) {
      if (!t.done) months[0].overdue++;
      continue;
    }
    const m = months[idx];
    if (!m) continue;
    m.total++;
    if (t.done) m.done++;
    else if (dayDiff(today, due) < 0) m.overdue++;
  }
  return months;
}

/** The checklist's landmark tasks, in date order, when the couple has them. */
export const milestoneTemplates = ["bookVenue", "bookPhotographer", "saveTheDates", "sendInvitations", "finalFitting"];
export function milestones(plan: Plan): Task[] {
  return plan.tasks
    .filter((t) => t.template && milestoneTemplates.includes(t.template))
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
}

/** Spending by category (actual where known, otherwise the estimate), largest first. */
export function budgetByCategory(plan: Plan): { category: string; amount: number }[] {
  const m = new Map<string, number>();
  for (const i of plan.budget) m.set(i.category, (m.get(i.category) ?? 0) + (i.actual ?? i.estimated ?? 0));
  return [...m].map(([category, amount]) => ({ category, amount })).filter((x) => x.amount > 0).sort((a, b) => b.amount - a.amount);
}

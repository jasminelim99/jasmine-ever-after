import { monthsBefore, parseISODate, toISODate } from "./dates";
import type { ISODate, Task } from "./types";
import { uid } from "./uid";

/** Suggested checklist, timed in months before the wedding (0.25 is about a week). */
export const taskTemplates = [
  { id: "setBudget", months: 12 },
  { id: "guestDraft", months: 12 },
  { id: "bookVenue", months: 11 },
  { id: "bookPhotographer", months: 10 },
  { id: "bookVideographer", months: 10 },
  { id: "chooseAttire", months: 9 },
  { id: "bookMakeup", months: 8 },
  { id: "bookFlorist", months: 7 },
  { id: "saveTheDates", months: 6 },
  { id: "chooseRings", months: 4 },
  { id: "orderCake", months: 3 },
  { id: "sendInvitations", months: 2 },
  { id: "seatingPlan", months: 1 },
  { id: "finalFitting", months: 1 },
  { id: "confirmVendors", months: 0.25 },
] as const;

export type TemplateId = (typeof taskTemplates)[number]["id"];

/**
 * Builds the suggested tasks. Each is due the given number of months before the wedding,
 * but never before today: a late start should not open with a wall of overdue tasks.
 */
export function suggestedTasks(weddingDate: ISODate | null, today: Date, skip: Set<string> = new Set()): Task[] {
  const wedding = parseISODate(weddingDate);
  return taskTemplates
    .filter((t) => !skip.has(t.id))
    .map((t) => {
      let due: ISODate | null = null;
      if (wedding) {
        const d =
          t.months < 1
            ? new Date(wedding.getFullYear(), wedding.getMonth(), wedding.getDate() - Math.round(t.months * 28))
            : monthsBefore(wedding, t.months);
        due = toISODate(d < today ? today : d);
      }
      return { id: uid(), title: "", template: t.id, due, done: false };
    });
}

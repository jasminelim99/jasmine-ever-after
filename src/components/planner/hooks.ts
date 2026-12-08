"use client";

import { useMemo, useSyncExternalStore } from "react";
import { parseISODate, toISODate } from "@/lib/plan/dates";
import { usePlanState } from "@/lib/plan/store";
import type { Plan, Table, Task } from "@/lib/plan/types";
import { fill, usePlanner } from "./context";

const noSubscribe = () => () => {};

/** Today's calendar date, read in the browser (stable for the whole day). */
export function useToday(): Date {
  const iso = useSyncExternalStore(noSubscribe, () => toISODate(new Date()), () => "2000-01-01");
  return useMemo(() => parseISODate(iso)!, [iso]);
}

/** The current plan. Screens are only shown once it exists (see PlannerShell). */
export function usePlan(): Plan {
  return usePlanState()!.plan!;
}

/** Display helpers that follow the chosen language without changing stored data. */
export function useLabels() {
  const { t } = usePlanner();
  const templates = t.app.checklist.templates as Record<string, string>;
  return {
    taskTitle: (task: Task) => task.title || (task.template && templates[task.template]) || "",
    tableName: (table: Table, index: number) => table.name || fill(t.app.seating.defaultName, { n: index + 1 }),
  };
}

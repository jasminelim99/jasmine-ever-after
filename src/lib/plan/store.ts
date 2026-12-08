"use client";

import { useSyncExternalStore } from "react";
import type { Plan, Profile } from "./types";

/**
 * Device storage for the plan (until accounts and the database arrive).
 * The plan is one JSON document in localStorage. Components read it with usePlan()
 * and change it with updatePlan(); every open tab stays in step via the storage event.
 */
const KEY = "jea:plan:v1";

type State = { plan: Plan | null; ok: boolean };

let state: State | undefined;
const listeners = new Set<() => void>();

function read(): State {
  try {
    const raw = window.localStorage.getItem(KEY);
    return { plan: raw ? normalise(JSON.parse(raw)) : null, ok: true };
  } catch {
    return { plan: null, ok: false };
  }
}

/** Fills in any field an older saved plan may lack, so the screens can rely on the shape. */
function normalise(p: Partial<Plan>): Plan | null {
  if (!p || typeof p !== "object" || !p.profile) return null;
  return {
    version: 1,
    sample: p.sample,
    profile: { currency: "MYR", photo: null, venue: "", totalBudget: null, date: null, partnerA: "", partnerB: "", ...(p.profile as Partial<Profile>) },
    budget: p.budget ?? [],
    guests: p.guests ?? [],
    tasks: p.tasks ?? [],
    vendors: p.vendors ?? [],
    tables: p.tables ?? [],
    createdAt: p.createdAt ?? new Date().toISOString(),
    updatedAt: p.updatedAt ?? new Date().toISOString(),
  };
}

function snapshot(): State {
  if (state === undefined) state = read();
  return state;
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      state = read();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Saves the plan (or removes it when null). Returns false when the browser refused to store it. */
export function savePlan(plan: Plan | null): boolean {
  let ok = true;
  try {
    if (plan) window.localStorage.setItem(KEY, JSON.stringify(plan));
    else window.localStorage.removeItem(KEY);
  } catch {
    ok = false;
  }
  // Keep showing what the couple typed even if it couldn't be stored, and say so.
  state = { plan, ok };
  emit();
  return ok;
}

/** Applies a change to the current plan and saves it. */
export function updatePlan(change: (plan: Plan) => Plan): boolean {
  const current = snapshot().plan;
  if (!current) return false;
  return savePlan({ ...change(current), updatedAt: new Date().toISOString() });
}

/** undefined while the browser hasn't been read yet (server render and first paint). */
export function usePlanState(): State | undefined {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}

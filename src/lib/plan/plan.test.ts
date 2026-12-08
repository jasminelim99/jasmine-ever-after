import { describe, expect, it } from "vitest";
import { dayDiff, monthsBefore, parseISODate, toISODate } from "./dates";
import { suggestedTasks, taskTemplates } from "./templates";
import { budgetTotals, countdown, guestCounts, seatingCounts, taskProgress, upcomingTasks } from "./selectors";
import { emptyPlan, samplePlan } from "./sample";

const today = new Date(2026, 11, 8);

describe("dates", () => {
  it("round-trips ISO dates and rejects impossible ones", () => {
    expect(toISODate(parseISODate("2027-06-12")!)).toBe("2027-06-12");
    expect(parseISODate("2027-02-30")).toBeNull();
    expect(parseISODate("12/06/2027")).toBeNull();
  });
  it("counts calendar days and steps back whole months", () => {
    expect(dayDiff(new Date(2026, 11, 8), new Date(2026, 11, 25))).toBe(17);
    expect(toISODate(monthsBefore(new Date(2027, 2, 31), 1))).toBe("2027-02-28");
  });
});

describe("suggested checklist", () => {
  it("times every task before the wedding and never before today", () => {
    const tasks = suggestedTasks("2027-06-12", today);
    expect(tasks).toHaveLength(taskTemplates.length);
    for (const t of tasks) {
      expect(t.due! >= "2026-12-08").toBe(true);
      expect(t.due! <= "2027-06-12").toBe(true);
      expect(t.title).toBe("");
    }
    expect(tasks.find((t) => t.template === "sendInvitations")!.due).toBe("2027-04-12");
  });
  it("leaves dates empty when the wedding date is unknown", () => {
    expect(suggestedTasks(null, today).every((t) => t.due === null)).toBe(true);
  });
});

describe("selectors", () => {
  it("counts down to the wedding", () => {
    const p = emptyPlan({ partnerA: "A", partnerB: "B", date: "2026-12-25", venue: "", totalBudget: null, withSuggestions: false, today });
    expect(countdown(p, today)).toEqual({ kind: "future", days: 17 });
    expect(countdown({ ...p, profile: { ...p.profile, date: null } }, today)).toEqual({ kind: "none" });
    expect(countdown({ ...p, profile: { ...p.profile, date: "2026-12-08" } }, today)).toEqual({ kind: "today" });
  });

  it("summarises the sample wedding from its own data", () => {
    const p = samplePlan(today);
    expect(taskProgress(p)).toEqual({ total: 15, done: 5, percent: 33 });
    const b = budgetTotals(p);
    expect(b.actual).toBe(41200);
    expect(b.remaining).toBe(80000 - 41200);
    expect(guestCounts(p)).toMatchObject({ total: 12, confirmed: 8, invited: 2, declined: 1, notInvited: 1 });
    expect(seatingCounts(p)).toMatchObject({ attending: 8, seated: 6, seats: 28 });
  });

  it("lists open tasks soonest first and flags overdue ones", () => {
    const p = emptyPlan({ partnerA: "A", partnerB: "B", date: null, venue: "", totalBudget: null, withSuggestions: false, today });
    p.tasks = [
      { id: "1", title: "Later", due: "2027-03-01", done: false },
      { id: "2", title: "Undated", due: null, done: false },
      { id: "3", title: "Late", due: "2026-12-01", done: false },
      { id: "4", title: "Done", due: "2026-12-02", done: true },
    ];
    const up = upcomingTasks(p, today);
    expect(up.map((t) => t.id)).toEqual(["3", "1", "2"]);
    expect(up[0].overdue).toBe(true);
  });
});

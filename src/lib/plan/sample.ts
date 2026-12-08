import { suggestedTasks } from "./templates";
import type { Plan } from "./types";
import { uid } from "./uid";

/** A believable sample wedding, clearly marked as a sample, for exploring the planner. */
export function samplePlan(today: Date): Plan {
  const now = new Date().toISOString();
  const tables = [
    { id: uid(), name: "", seats: 10 },
    { id: uid(), name: "", seats: 10 },
    { id: uid(), name: "", seats: 8 },
  ];
  const [t1, t2] = tables.map((t) => t.id);
  const tasks = suggestedTasks("2027-06-12", today).map((t, i) => ({ ...t, done: i < 5 }));
  return {
    version: 1,
    sample: true,
    profile: {
      partnerA: "Mei",
      partnerB: "Adam",
      date: "2027-06-12",
      venue: "The Glasshouse, Kuala Lumpur",
      totalBudget: 80000,
      currency: "MYR",
      photo: null,
    },
    budget: [
      { id: uid(), name: "Venue deposit and balance", category: "venue", estimated: 22000, actual: 22000, paid: 11000, note: "" },
      { id: uid(), name: "Wedding dinner, 28 tables", category: "catering", estimated: 24000, actual: null, paid: null, note: "" },
      { id: uid(), name: "Photography package", category: "photography", estimated: 7500, actual: 7200, paid: 2000, note: "" },
      { id: uid(), name: "Videography", category: "videography", estimated: 6000, actual: 5800, paid: 1500, note: "" },
      { id: uid(), name: "Gown and suit", category: "attire", estimated: 6500, actual: 6200, paid: 6200, note: "" },
      { id: uid(), name: "Bridal makeup, two looks", category: "beauty", estimated: 2500, actual: null, paid: null, note: "" },
      { id: uid(), name: "Bouquet and stage florals", category: "flowers", estimated: 4500, actual: null, paid: null, note: "" },
      { id: uid(), name: "Invitations", category: "stationery", estimated: 1200, actual: null, paid: null, note: "" },
    ],
    guests: [
      { name: "Tan Wei Ling", group: "family", status: "confirmed", diet: "none", tableId: t1 },
      { name: "Wong Mei Fong", group: "family", status: "confirmed", diet: "vegetarian", tableId: t1 },
      { name: "Lim Ah Seng", group: "family", status: "confirmed", diet: "noBeef", tableId: t1 },
      { name: "Adam's parents", group: "family", status: "confirmed", diet: "none", tableId: t1 },
      { name: "Nur Aisyah", group: "friends", status: "confirmed", diet: "halal", tableId: t2 },
      { name: "Daniel Lee", group: "friends", status: "confirmed", diet: "none", tableId: t2 },
      { name: "Priya Nair", group: "friends", status: "confirmed", diet: "vegetarian", tableId: null },
      { name: "Chong Kar Wai", group: "friends", status: "invited", diet: "none", tableId: null },
      { name: "Sarah Ong", group: "work", status: "confirmed", diet: "none", tableId: null },
      { name: "Ahmad Faiz", group: "work", status: "invited", diet: "halal", tableId: null },
      { name: "Jessica Tan", group: "work", status: "declined", diet: "none", tableId: null },
      { name: "Grace Yeoh", group: "friends", status: "notInvited", diet: "allergy", tableId: null, note: "Nut allergy" },
    ].map((g) => ({ id: uid(), note: "", ...g })) as Plan["guests"],
    tasks,
    vendors: [
      { name: "The Glasshouse", category: "venue", contact: "Events team", phone: "", email: "", quote: 24000, agreed: 22000, payment: "deposit", note: "" },
      { name: "Lumière Studio", category: "photography", contact: "Joyce", phone: "", email: "", quote: 7500, agreed: 7200, payment: "deposit", note: "Includes pre-wedding shoot" },
      { name: "Still Motion Films", category: "videography", contact: "Ken", phone: "", email: "", quote: 6200, agreed: 5800, payment: "deposit", note: "" },
      { name: "Blush & Bloom", category: "florist", contact: "Amanda", phone: "", email: "", quote: 4800, agreed: null, payment: "none", note: "Peonies if in season" },
    ].map((v) => ({ id: uid(), ...v })) as Plan["vendors"],
    tables,
    // The sample couple began planning a few months ago, so the journey line has somewhere to start.
    createdAt: new Date(today.getFullYear(), today.getMonth() - 4, today.getDate()).toISOString(),
    updatedAt: now,
  };
}

export function emptyPlan(input: {
  partnerA: string;
  partnerB: string;
  date: string | null;
  venue: string;
  totalBudget: number | null;
  withSuggestions: boolean;
  today: Date;
}): Plan {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      partnerA: input.partnerA.trim(),
      partnerB: input.partnerB.trim(),
      date: input.date,
      venue: input.venue.trim(),
      totalBudget: input.totalBudget,
      currency: "MYR",
      photo: null,
    },
    budget: [],
    guests: [],
    tasks: input.withSuggestions ? suggestedTasks(input.date, input.today) : [],
    vendors: [],
    tables: [],
    createdAt: now,
    updatedAt: now,
  };
}

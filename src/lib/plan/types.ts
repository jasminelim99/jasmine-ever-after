/** A calendar date with no time zone: "YYYY-MM-DD". */
export type ISODate = string;

export const budgetCategories = [
  "venue", "catering", "attire", "beauty", "photography", "videography", "flowers",
  "decor", "entertainment", "stationery", "rings", "cake", "transport", "gifts", "other",
] as const;
export type BudgetCategory = (typeof budgetCategories)[number];

export const vendorCategories = [
  "venue", "catering", "photography", "videography", "makeup", "florist", "decor",
  "attire", "entertainment", "cake", "stationery", "planner", "transport", "other",
] as const;
export type VendorCategory = (typeof vendorCategories)[number];

export const guestGroups = ["family", "friends", "work", "other"] as const;
export type GuestGroup = (typeof guestGroups)[number];

export const guestStatuses = ["notInvited", "invited", "confirmed", "declined"] as const;
export type GuestStatus = (typeof guestStatuses)[number];

export const diets = ["none", "vegetarian", "vegan", "halal", "noBeef", "noPork", "allergy"] as const;
export type Diet = (typeof diets)[number];

export const paymentStatuses = ["none", "deposit", "paid"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export type Profile = {
  partnerA: string;
  partnerB: string;
  date: ISODate | null;
  venue: string;
  totalBudget: number | null;
  /** ISO 4217 code; MYR for Malaysia. */
  currency: string;
  /** The couple's own photograph, stored as a resized data URL. */
  photo: string | null;
};

export type BudgetItem = {
  id: string;
  name: string;
  category: BudgetCategory;
  estimated: number | null;
  actual: number | null;
  paid: number | null;
  note: string;
};

export type Guest = {
  id: string;
  name: string;
  group: GuestGroup;
  status: GuestStatus;
  diet: Diet;
  note: string;
  tableId: string | null;
};

export type Task = {
  id: string;
  /** Empty when the task is an untouched suggestion: its title then follows the chosen language. */
  title: string;
  template?: string;
  due: ISODate | null;
  done: boolean;
};

export type Vendor = {
  id: string;
  name: string;
  category: VendorCategory;
  contact: string;
  phone: string;
  email: string;
  quote: number | null;
  agreed: number | null;
  payment: PaymentStatus;
  note: string;
};

export type Table = {
  id: string;
  /** Empty means "Table {n}" in the chosen language. */
  name: string;
  seats: number;
};

export type Plan = {
  version: 1;
  sample?: boolean;
  profile: Profile;
  budget: BudgetItem[];
  guests: Guest[];
  tasks: Task[];
  vendors: Vendor[];
  tables: Table[];
  createdAt: string;
  updatedAt: string;
};

import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultPackages, type CustomerPackage, type Package, type PaymentStatus } from "./types";

/**
 * Packages and the team's in-store payment records.
 * - Supabase tables packages / customer_packages when the database is configured.
 * - .data/packages.json when ENQUIRY_STORE=local-file outside production (for trying it out only).
 * - Otherwise the two confirmed packages, read-only, and no payment records at all.
 */
export interface PackageStore {
  kind: "supabase" | "local-file" | "bundled";
  editable: boolean;
  listPackages(): Promise<Package[]>;
  savePackage(p: Package): Promise<void>;
  listCustomers(filter?: { status?: PaymentStatus; q?: string }): Promise<CustomerPackage[]>;
  getCustomer(id: string): Promise<CustomerPackage | null>;
  saveCustomer(c: CustomerPackage): Promise<void>;
}

let cached: PackageStore | undefined;

export function getPackageStore(): PackageStore {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) cached = supabaseStore(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
  else if (process.env.ENQUIRY_STORE === "local-file" && process.env.NODE_ENV !== "production") cached = fileStore();
  else cached = readOnly();
  return cached;
}

const byQuery = (q: string | undefined) => {
  const term = (q ?? "").trim().toLowerCase();
  return (c: CustomerPackage) =>
    !term || [c.name, c.whatsapp, c.email ?? "", c.enquiryReference ?? ""].some((v) => v.toLowerCase().includes(term));
};

function readOnly(): PackageStore {
  const refuse = async () => {
    throw new Error("Packages and payment records can only be changed once the database is connected.");
  };
  return {
    kind: "bundled",
    editable: false,
    listPackages: async () => structuredClone(defaultPackages),
    savePackage: refuse,
    listCustomers: async () => [],
    getCustomer: async () => null,
    saveCustomer: refuse,
  };
}

/* ---------------------------------------------------------------- Supabase */

type PackageRow = { id: string; name_en: string; name_zh: string; price_rm: number; sort: number; enabled: boolean };
type CustomerRow = {
  id: string; created_at: string; updated_at: string; name: string; whatsapp: string; email: string | null;
  enquiry_id: string | null; enquiry_reference: string | null; user_id: string | null; package_id: string | null;
  status: PaymentStatus; amount_paid_rm: number | null; paid_at: string | null; payment_note: string | null;
  activated_at: string | null; notes: string | null; history: CustomerPackage["history"] | null;
};

const fromCustomerRow = (r: CustomerRow): CustomerPackage => ({
  id: r.id, createdAt: r.created_at, updatedAt: r.updated_at, name: r.name, whatsapp: r.whatsapp, email: r.email,
  enquiryId: r.enquiry_id, enquiryReference: r.enquiry_reference, userId: r.user_id, packageId: r.package_id,
  status: r.status, amountPaid: r.amount_paid_rm, paidAt: r.paid_at, paymentNote: r.payment_note,
  activatedAt: r.activated_at, notes: r.notes, history: r.history ?? [],
});

function supabaseStore(db: SupabaseClient): PackageStore {
  const fail = (what: string, error: { message: string } | null) => {
    if (error) throw new Error(`Supabase ${what} failed: ${error.message}`);
  };
  return {
    kind: "supabase",
    editable: true,
    async listPackages() {
      const { data, error } = await db.from("packages").select("*").order("sort");
      fail("packages read", error);
      return (data as PackageRow[]).map((r) => ({ id: r.id, name: { en: r.name_en, zh: r.name_zh }, price: r.price_rm, sort: r.sort, enabled: r.enabled }));
    },
    async savePackage(p) {
      const { error } = await db.from("packages").upsert({ id: p.id, name_en: p.name.en, name_zh: p.name.zh, price_rm: p.price, sort: p.sort, enabled: p.enabled });
      fail("package save", error);
    },
    async listCustomers(f = {}) {
      let q = db.from("customer_packages").select("*").order("updated_at", { ascending: false }).limit(500);
      if (f.status) q = q.eq("status", f.status);
      const { data, error } = await q;
      fail("customers read", error);
      return (data as CustomerRow[]).map(fromCustomerRow).filter(byQuery(f.q));
    },
    async getCustomer(id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
      const { data, error } = await db.from("customer_packages").select("*").eq("id", id).maybeSingle();
      fail("customer read", error);
      return data ? fromCustomerRow(data as CustomerRow) : null;
    },
    async saveCustomer(c) {
      const { error } = await db.from("customer_packages").upsert({
        id: c.id, name: c.name, whatsapp: c.whatsapp, email: c.email, enquiry_id: c.enquiryId, enquiry_reference: c.enquiryReference,
        user_id: c.userId, package_id: c.packageId, status: c.status, amount_paid_rm: c.amountPaid, paid_at: c.paidAt,
        payment_note: c.paymentNote, activated_at: c.activatedAt, notes: c.notes, history: c.history,
      });
      fail("customer save", error);
    },
  };
}

/* -------------------------------------------------------------- local file */

type FileData = { packages: Package[]; customers: CustomerPackage[] };

function fileStore(): PackageStore {
  const file = path.join(process.cwd(), ".data", "packages.json");
  let queue: Promise<unknown> = Promise.resolve();
  const load = async (): Promise<FileData> => {
    try {
      return JSON.parse(await readFile(file, "utf8")) as FileData;
    } catch {
      return { packages: structuredClone(defaultPackages), customers: [] };
    }
  };
  const change = (fn: (d: FileData) => void) => {
    const run = queue.then(async () => {
      const d = await load();
      fn(d);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(`${file}.tmp`, JSON.stringify(d, null, 1));
      await rename(`${file}.tmp`, file);
    });
    queue = run.catch(() => undefined);
    return run;
  };
  const upsert = <T extends { id: string }>(list: T[], item: T) => {
    const i = list.findIndex((x) => x.id === item.id);
    if (i >= 0) list[i] = item;
    else list.push(item);
  };
  return {
    kind: "local-file",
    editable: true,
    listPackages: async () => (await load()).packages.sort((a, b) => a.sort - b.sort),
    savePackage: (p) => change((d) => upsert(d.packages, p)),
    async listCustomers(f = {}) {
      return (await load()).customers
        .filter((c) => !f.status || c.status === f.status)
        .filter(byQuery(f.q))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    getCustomer: async (id) => (await load()).customers.find((c) => c.id === id) ?? null,
    saveCustomer: (c) => change((d) => upsert(d.customers, c)),
  };
}

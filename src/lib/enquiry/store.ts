import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { EnquiryStatus } from "./options";
import { newReference, type Enquiry, type EnquiryInput, type EnquiryNote } from "./schema";
import { matches, searchTerm, type EnquiryFilter } from "./filter";

export interface EnquiryStore {
  kind: "supabase" | "local-file";
  create(input: EnquiryInput): Promise<{ id: string; reference: string }>;
  list(filter: EnquiryFilter): Promise<Enquiry[]>;
  get(id: string): Promise<Enquiry | null>;
  setStatus(id: string, status: EnquiryStatus): Promise<void>;
  addNote(id: string, body: string): Promise<void>;
}

/**
 * Where enquiries are kept.
 * - Supabase when SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY are set.
 * - A local JSON file only when ENQUIRY_STORE=local-file and the app is NOT running in production —
 *   for trying the flow on a laptop, never for real customer data.
 * - Otherwise nothing: the site says online submissions aren't available rather than pretending.
 */
export function storageConfig(): { kind: "supabase" | "local-file" | null; missing: string[] } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) return { kind: "supabase", missing: [] };
  if (process.env.ENQUIRY_STORE === "local-file" && process.env.NODE_ENV !== "production") return { kind: "local-file", missing: [] };
  const missing = [];
  if (!url) missing.push("SUPABASE_URL");
  if (!key) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  return { kind: null, missing };
}

let cached: EnquiryStore | null | undefined;

export function getStore(): EnquiryStore | null {
  if (cached !== undefined) return cached;
  const { kind } = storageConfig();
  cached = kind === "supabase" ? supabaseStore() : kind === "local-file" ? fileStore() : null;
  return cached;
}

/* ---------------------------------------------------------------- Supabase */

type Row = {
  id: string; reference: string; created_at: string; status: EnquiryStatus; locale: "en" | "zh";
  bride_name: string; groom_name: string; whatsapp: string; email: string | null;
  location: string; wedding_date: string | null; celebration: Enquiry["celebration"]; celebration_other: string | null;
  guests: number; venue: string | null; services: Enquiry["services"]; styles: Enquiry["styles"];
  budget: Enquiry["budget"]; planning_status: Enquiry["planningStatus"]; notes: string | null;
  enquiry_notes?: { id: string; body: string; created_at: string }[];
};

function fromRow(r: Row): Enquiry {
  return {
    id: r.id, reference: r.reference, createdAt: r.created_at, status: r.status, locale: r.locale,
    brideName: r.bride_name, groomName: r.groom_name, whatsapp: r.whatsapp, email: r.email,
    location: r.location, weddingDate: r.wedding_date, celebration: r.celebration, celebrationOther: r.celebration_other,
    guests: r.guests, venue: r.venue, services: r.services ?? [], styles: r.styles ?? [],
    budget: r.budget, planningStatus: r.planning_status, notes: r.notes,
    internalNotes: (r.enquiry_notes ?? [])
      .map((n) => ({ id: n.id, body: n.body, createdAt: n.created_at }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}

function toRow(e: EnquiryInput, reference: string) {
  return {
    reference, locale: e.locale,
    bride_name: e.brideName, groom_name: e.groomName, whatsapp: e.whatsapp, email: e.email,
    location: e.location, wedding_date: e.weddingDate, celebration: e.celebration, celebration_other: e.celebrationOther,
    guests: e.guests, venue: e.venue, services: e.services, styles: e.styles,
    budget: e.budget, planning_status: e.planningStatus, notes: e.notes,
    consent_at: new Date().toISOString(),
  };
}

function supabaseStore(): EnquiryStore {
  // The service-role key bypasses row level security, so it is only ever used here, on the server.
  const db: SupabaseClient = createClient(
    (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const fail = (what: string, error: { message: string } | null) => {
    if (error) throw new Error(`Supabase ${what} failed: ${error.message}`);
  };
  return {
    kind: "supabase",
    async create(input) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const reference = newReference();
        const { data, error } = await db.from("enquiries").insert(toRow(input, reference)).select("id, reference").single();
        if (!error) return data as { id: string; reference: string };
        if (error.code !== "23505") fail("insert", error); // 23505: reference already taken, try another
      }
      throw new Error("Supabase insert failed: could not find a free reference");
    },
    async list(f) {
      let q = db.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500);
      const term = searchTerm(f.q).replace(/[.]/g, " ");
      if (term) q = q.or(`bride_name.ilike.*${term}*,groom_name.ilike.*${term}*,reference.ilike.*${term}*`);
      if (f.status) q = q.eq("status", f.status);
      if (f.from) q = q.gte("wedding_date", f.from);
      if (f.to) q = q.lte("wedding_date", f.to);
      const { data, error } = await q;
      fail("list", error);
      return (data as Row[]).map(fromRow);
    },
    async get(id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
      const { data, error } = await db.from("enquiries").select("*, enquiry_notes(id, body, created_at)").eq("id", id).maybeSingle();
      fail("read", error);
      return data ? fromRow(data as Row) : null;
    },
    async setStatus(id, status) {
      const { error } = await db.from("enquiries").update({ status }).eq("id", id);
      fail("status update", error);
    },
    async addNote(id, body) {
      const { error } = await db.from("enquiry_notes").insert({ enquiry_id: id, body });
      fail("note insert", error);
    },
  };
}

/* ------------------------------------------------- Local file (development only) */

function fileStore(): EnquiryStore {
  const dir = path.join(process.cwd(), ".data");
  const file = path.join(dir, "enquiries.json");
  let queue: Promise<unknown> = Promise.resolve();

  async function load(): Promise<Enquiry[]> {
    try {
      return JSON.parse(await readFile(file, "utf8")) as Enquiry[];
    } catch {
      return [];
    }
  }
  /** One change at a time, written to a temporary file first so a crash can't leave half a file. */
  function change<T>(fn: (all: Enquiry[]) => T): Promise<T> {
    const run = queue.then(async () => {
      const all = await load();
      const out = fn(all);
      await mkdir(dir, { recursive: true });
      await writeFile(`${file}.tmp`, JSON.stringify(all, null, 2));
      await rename(`${file}.tmp`, file);
      return out;
    });
    queue = run.catch(() => undefined);
    return run;
  }
  const must = (all: Enquiry[], id: string) => {
    const e = all.find((x) => x.id === id);
    if (!e) throw new Error("Enquiry not found");
    return e;
  };

  return {
    kind: "local-file",
    create: (input) =>
      change((all) => {
        const e: Enquiry = { ...input, id: crypto.randomUUID(), reference: newReference(), createdAt: new Date().toISOString(), status: "new", internalNotes: [] };
        all.push(e);
        return { id: e.id, reference: e.reference };
      }),
    async list(f) {
      return (await load()).filter((e) => matches(e, f)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async get(id) {
      return (await load()).find((e) => e.id === id) ?? null;
    },
    setStatus: (id, status) =>
      change((all) => {
        must(all, id).status = status;
      }),
    addNote: (id, body) =>
      change((all) => {
        const note: EnquiryNote = { id: crypto.randomUUID(), body, createdAt: new Date().toISOString() };
        must(all, id).internalNotes.unshift(note);
      }),
  };
}

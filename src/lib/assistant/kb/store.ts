import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import seed from "./seed-v1.json";
import type { Category, Entry, KnowledgeBase } from "./types";

/**
 * Where the approved Q&A Index lives.
 * - Supabase tables qa_categories / qa_entries when the database is configured (editable in admin).
 * - .data/knowledge.json when ENQUIRY_STORE=local-file outside production (editable, for trying it out).
 * - Otherwise the approved V1.0 set shipped with the server (read-only). It is never sent to the browser
 *   as a whole: the browser only receives the one answer it asked for.
 */
export interface KnowledgeStore {
  kind: "supabase" | "local-file" | "bundled";
  editable: boolean;
  load(): Promise<KnowledgeBase>;
  saveEntry(entry: Entry): Promise<void>;
  saveCategory(category: Category): Promise<void>;
}

const bundled = seed as KnowledgeBase;
let cached: KnowledgeStore | undefined;

export function getKnowledgeStore(): KnowledgeStore {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) cached = supabaseStore(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
  else if (process.env.ENQUIRY_STORE === "local-file" && process.env.NODE_ENV !== "production") cached = fileStore();
  else cached = readOnly();
  return cached;
}

function readOnly(): KnowledgeStore {
  const refuse = async () => {
    throw new Error("The knowledge base can only be edited once the database is connected.");
  };
  return { kind: "bundled", editable: false, load: async () => bundled, saveEntry: refuse, saveCategory: refuse };
}

/** A short-lived copy so every chat message doesn't hit the database; saving clears it. */
function withCache(load: () => Promise<KnowledgeBase>) {
  let value: { kb: KnowledgeBase; at: number } | null = null;
  return {
    load: async () => {
      if (!value || Date.now() - value.at > 30_000) value = { kb: await load(), at: Date.now() };
      return value.kb;
    },
    clear: () => {
      value = null;
    },
  };
}

type CatRow = { id: string; name_en: string; name_zh: string; name_ms: string | null; sort: number; enabled: boolean };
type EntryRow = {
  id: string; category_id: string; sort: number; enabled: boolean; show_enquiry: boolean;
  question_en: string; question_zh: string; question_ms: string | null;
  answer_en: string; answer_zh: string; answer_ms: string | null;
  keywords: string[] | null; updated_at: string;
};

function supabaseStore(db: SupabaseClient): KnowledgeStore {
  const fail = (what: string, error: { message: string } | null) => {
    if (error) throw new Error(`Supabase ${what} failed: ${error.message}`);
  };
  const cache = withCache(async () => {
    const [c, e] = await Promise.all([
      db.from("qa_categories").select("*").order("sort"),
      db.from("qa_entries").select("*").order("sort"),
    ]);
    fail("knowledge read", c.error ?? e.error);
    return {
      categories: (c.data as CatRow[]).map((r) => ({ id: r.id, name: { en: r.name_en, zh: r.name_zh, ms: r.name_ms ?? "" }, sort: r.sort, enabled: r.enabled })),
      entries: (e.data as EntryRow[]).map((r) => ({
        id: r.id, categoryId: r.category_id, sort: r.sort, enabled: r.enabled, showEnquiry: r.show_enquiry,
        question: { en: r.question_en, zh: r.question_zh, ms: r.question_ms ?? "" },
        answer: { en: r.answer_en, zh: r.answer_zh, ms: r.answer_ms ?? "" },
        keywords: r.keywords ?? [], updatedAt: r.updated_at,
      })),
    };
  });
  return {
    kind: "supabase",
    editable: true,
    load: cache.load,
    async saveEntry(e) {
      const { error } = await db.from("qa_entries").upsert({
        id: e.id, category_id: e.categoryId, sort: e.sort, enabled: e.enabled, show_enquiry: e.showEnquiry,
        question_en: e.question.en, question_zh: e.question.zh, question_ms: e.question.ms || null,
        answer_en: e.answer.en, answer_zh: e.answer.zh, answer_ms: e.answer.ms || null, keywords: e.keywords,
      });
      fail("entry save", error);
      cache.clear();
    },
    async saveCategory(c) {
      const { error } = await db.from("qa_categories").upsert({ id: c.id, name_en: c.name.en, name_zh: c.name.zh, name_ms: c.name.ms || null, sort: c.sort, enabled: c.enabled });
      fail("category save", error);
      cache.clear();
    },
  };
}

function fileStore(): KnowledgeStore {
  const file = path.join(process.cwd(), ".data", "knowledge.json");
  let queue: Promise<unknown> = Promise.resolve();
  const load = async (): Promise<KnowledgeBase> => {
    try {
      return JSON.parse(await readFile(file, "utf8")) as KnowledgeBase;
    } catch {
      return structuredClone(bundled);
    }
  };
  const change = (fn: (kb: KnowledgeBase) => void) => {
    const run = queue.then(async () => {
      const kb = await load();
      fn(kb);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(`${file}.tmp`, JSON.stringify(kb, null, 1));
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
    load,
    saveEntry: (e) => change((kb) => upsert(kb.entries, { ...e, updatedAt: new Date().toISOString() })),
    saveCategory: (c) => change((kb) => upsert(kb.categories, c)),
  };
}

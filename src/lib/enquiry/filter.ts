import type { EnquiryStatus } from "./options";
import { isStatus, type Enquiry } from "./schema";

export type EnquiryFilter = { q: string; status: EnquiryStatus | null; from: string | null; to: string | null };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Reads the admin list's search parameters, ignoring anything malformed. */
export function parseFilter(params: Record<string, string | string[] | undefined>): EnquiryFilter {
  const one = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v) ?? "";
  };
  const q = one("q").trim().slice(0, 80);
  const status = one("status");
  const from = one("from");
  const to = one("to");
  return { q, status: isStatus(status) ? status : null, from: ISO.test(from) ? from : null, to: ISO.test(to) ? to : null };
}

/** Search words safe to put inside a database filter: letters, digits, spaces, a few marks. */
export function searchTerm(q: string): string {
  return q.replace(/[^\p{L}\p{N}\s\-'.@]/gu, " ").replace(/\s+/g, " ").trim();
}

/** The same rules the database query applies, for the local test store. */
export function matches(e: Enquiry, f: EnquiryFilter): boolean {
  const q = searchTerm(f.q).toLowerCase();
  if (q && ![e.brideName, e.groomName, e.reference].some((v) => v.toLowerCase().includes(q))) return false;
  if (f.status && e.status !== f.status) return false;
  if ((f.from || f.to) && !e.weddingDate) return false;
  if (f.from && e.weddingDate! < f.from) return false;
  if (f.to && e.weddingDate! > f.to) return false;
  return true;
}

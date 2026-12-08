import type { Entry, ReplyLang } from "./types";

/**
 * Finds the approved entry a question is asking about, or nothing.
 * Words (English, Malay) and character pairs (Chinese) are weighted by how rare they are across
 * the knowledge base, then compared by cosine similarity. A keyword phrase found whole in the
 * question is a strong signal. When nothing is clearly close, the answer is "no match": the
 * assistant must never stretch an unrelated answer to fit.
 */
const STOP = new Set(
  (
    "a an the i me my we our us you your yours is are am was were be been do does did can could will would should shall may might " +
    "to of in on at for with and or but if so it its this that these those there here what which who whom how when where why " +
    "as by up from into than then please pls hi hello thanks thank just about any some have has had get got need want like any also not no yes too very " +
    // Malay
    "saya kami kita anda awak boleh ke ya tak tidak apa apakah adakah bagaimana macam mana bila bilakah berapa di dan atau " +
    "untuk dengan yang ini itu ada perlu nak mahu dari daripada pada sahaja je lah kah sila guna menggunakan sebuah " +
    // Verbs that say nothing about the topic
    "mark work use using tell know give make let see show add put set keep"
  ).split(" "),
);
const ZH_STOP = new Set("我们你的吗呢吧了是在有和与可以能要请问么什怎样帮".split(""));

export function tokens(text: string): string[] {
  const s = text.toLowerCase().normalize("NFKC").replace(/[’']/g, "");
  const out: string[] = [];
  for (const w of s.match(/[a-z0-9]+/g) ?? []) {
    if (STOP.has(w) || w.length < 2) continue;
    out.push(w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
  }
  for (const run of s.match(/[㐀-鿿]+/g) ?? []) {
    const chars = [...run].filter((c) => !ZH_STOP.has(c));
    if (chars.length === 1) out.push(chars[0]);
    for (let i = 0; i < chars.length - 1; i++) out.push(chars[i] + chars[i + 1]);
  }
  return out;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKC").replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export type Index = { docs: { entry: Entry; bags: Map<string, number>[]; phrases: string[] }[]; idf: (t: string) => number; known: (t: string) => boolean };

export function buildIndex(entries: Entry[]): Index {
  const df = new Map<string, number>();
  const docs = entries.map((entry) => {
    const texts = [entry.question.en, entry.question.zh, entry.question.ms, ...entry.keywords].filter(Boolean);
    const bags = texts.map((t) => {
      const m = new Map<string, number>();
      for (const tok of tokens(t)) m.set(tok, 1);
      return m;
    });
    const all = new Set(bags.flatMap((b) => [...b.keys()]));
    for (const t of all) df.set(t, (df.get(t) ?? 0) + 1);
    // Phrases strong enough to decide on their own: several words, or three or more Chinese characters.
    const phrases = entry.keywords.map(norm).filter((p) => (/[\u3400-\u9fff]/.test(p) ? p.replace(/\s/g, "").length >= 3 : p.includes(" ")));
    return { entry, bags, phrases };
  });
  const n = Math.max(entries.length, 1);
  return { docs, idf: (t) => Math.log(1 + n / (df.get(t) ?? 0.5)), known: (t) => df.has(t) };
}

/**
 * Cosine similarity, but only counted when most of what the customer asked about is covered:
 * "recommend a florist" shares "recommend" with "recommend venues", yet the florist part is unanswered.
 */
function similarity(q: Map<string, number>, d: Map<string, number>, idf: (t: string) => number): number {
  let dot = 0, qn = 0, dn = 0;
  for (const t of q.keys()) qn += idf(t) ** 2;
  for (const t of d.keys()) {
    const w = idf(t) ** 2;
    dn += w;
    if (q.has(t)) dot += w;
  }
  if (!qn || !dn || dot / qn < 0.5) return 0;
  return dot / Math.sqrt(qn * dn);
}

/**
 * The question's terms. Chinese has no spaces, so a pair of characters the knowledge base doesn't
 * know is usually just a cut between two words and is ignored. Two or more unknown pairs in a row,
 * though, are a word the knowledge base has never seen (花艺师, florist) and count against a match,
 * just like an unknown English or Malay word does.
 */
function queryBag(index: Index, question: string): Map<string, number> {
  const bag = new Map<string, number>();
  let unknownRun = 0;
  let unknownWords = 0;
  const closeRun = () => {
    if (unknownRun >= 2) bag.set(`?unknown-${unknownWords++}`, 1);
    unknownRun = 0;
  };
  for (const t of tokens(question)) {
    const han = /[\u3400-\u9fff]/.test(t);
    if (!han) {
      closeRun();
      bag.set(t, 1);
    } else if (index.known(t)) {
      closeRun();
      bag.set(t, 1);
    } else unknownRun++;
  }
  closeRun();
  return bag;
}

export type Match = { entry: Entry; score: number };

export const MATCH_THRESHOLD = 0.5;

export function findAnswer(index: Index, question: string): Match | null {
  const qBag = queryBag(index, question);
  const qText = ` ${norm(question)} `;
  const scored = index.docs.map((d) => {
    let score = Math.max(0, ...d.bags.map((b) => similarity(qBag, b, index.idf)));
    // A whole keyword phrase in the question (Chinese phrases need no spaces around them).
    if (d.phrases.some((p) => (/[㐀-鿿]/.test(p) ? qText.includes(p) : qText.includes(` ${p} `)))) score = Math.max(score, 0.62) + 0.15;
    return { entry: d.entry, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  if (!best || best.score < MATCH_THRESHOLD) return null;
  return best;
}

/** Which language to answer in: Chinese characters → zh, Malay words → ms, otherwise English. */
const MALAY = new Set(
  "saya kami anda awak boleh tak tidak apa bagaimana macam mana bila berapa untuk dengan yang ini itu ada perlu nak mahu dari daripada sahaja je lah sila perkahwinan kahwin majlis tetamu tempat harga pakej bajet perkhidmatan tarikh telefon pasangan terima kasih hai selamat sebuah kos guna keperluan pemakanan jejak menjejak merekod cari mencari setiap tahun bayar membayar sendiri lebih satu gaya tema"
    .split(" "),
);
export function replyLanguage(text: string, fallback: ReplyLang): ReplyLang {
  const han = (text.match(/[㐀-鿿]/g) ?? []).length;
  // Names and acronyms that appear in every language don't count as English.
  const words = text.toLowerCase().replace(/jasmine ever after|whatsapp|rsvp|\bai\b|ipad/g, " ").match(/[a-z]+/g) ?? [];
  if (han >= 4 || (han > 0 && han * 2 >= words.join("").length)) return "zh";
  const malay = words.filter((w) => MALAY.has(w) || (w.length > 4 && w.endsWith("kah"))).length;
  if (malay >= 2 || (malay === 1 && words.length <= 2)) return "ms";
  if (words.join("").length >= 4) return "en";
  return fallback;
}

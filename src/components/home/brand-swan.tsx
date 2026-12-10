import type { Dictionary } from "@/i18n/dictionaries";
import type { CSSProperties } from "react";
import { SwanArt } from "@/components/swan";

/** Splits a sentence into words (Chinese included) so each can brighten in turn as it scrolls by. */
function words(text: string) {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "word" }).segment(text), (s) => s.segment);
}

/**
 * Units a heading may break between. The segmenter leaves some Chinese words as single
 * characters (每|个), so single characters are paired up, a measure word stays with its noun and
 * punctuation stays with the word before it: 优雅|藏在|每个细节|里。
 */
function phrases(text: string) {
  const out: string[] = [];
  let single = false;
  for (const w of words(text)) {
    const last = out.length - 1;
    if (/^[\p{P}]$/u.test(w) && last >= 0) out[last] += w;
    else if (last >= 0 && /^[每这那一各]个$/u.test(out[last]) && /\p{Script=Han}/u.test(w)) {
      out[last] += w;
      single = false;
      continue;
    }
    else if (/^\p{Script=Han}$/u.test(w) && single) {
      out[last] += w;
      single = false;
      continue;
    } else out.push(w);
    single = /^\p{Script=Han}$/u.test(w);
  }
  return out;
}

/**
 * A quiet introduction to the brand's swan: the artwork beside a short note and four values.
 * The note is the page's one scroll-led moment: its words brighten one after another as the
 * section passes (fully visible where scroll timelines or motion are unavailable).
 */
export function BrandSwan({ dict }: { dict: Dictionary }) {
  const m = dict.mascot;
  const parts = words(m.line);
  return (
    <section className="bg-[radial-gradient(ellipse_at_30%_50%,#f8ece6_0%,transparent_58%),linear-gradient(180deg,var(--color-cream)_0%,var(--color-ivory)_100%)]">
      <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-5 py-20 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14 lg:py-28">
        <div className="reveal mx-auto w-full max-w-[300px] md:max-w-[420px]">
          <SwanArt alt={m.alt} sizes="(min-width: 768px) 420px, 300px" className="swan-in" />
        </div>
        <div className="reveal text-center md:text-left">
          {/* Whole words stay together, so a Chinese heading never breaks inside a word such as 每个. */}
          <h2 className="text-h2">
            {phrases(m.title).map((w, i) => (w.trim() ? <span key={i} className="inline-block">{w}</span> : w))}
          </h2>
          <p className="scrub mx-auto mt-6 max-w-lg font-serif text-balance text-[22px] leading-snug text-brown sm:text-[25px] md:mx-0" style={{ "--n": parts.length } as CSSProperties}>
            {parts.map((w, i) =>
              w.trim() ? (
                <span key={i} className="scrub-word" style={{ "--i": i } as CSSProperties}>
                  {w}
                </span>
              ) : (
                w
              ),
            )}
          </p>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 md:justify-start">
            {m.values.map((v, i) => (
              <li key={v} className="flex items-center gap-6 font-serif text-[20px] text-brown/85">
                {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-gold" />}
                {v}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

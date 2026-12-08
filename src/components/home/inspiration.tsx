import type { Dictionary } from "@/i18n/dictionaries";
import { images } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

/** Two portraits set like a magazine spread, with the four wedding moods in type beside them. */
export function Inspiration({ dict }: { dict: Dictionary }) {
  const s = dict.inspiration.styles;
  const moods = [s.classic, s.minimal, s.garden, s.luxury];
  return (
    <section id="inspiration" className="bg-paper">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-36">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="reveal">
          <p className="eyebrow">{dict.eyebrows.inspiration}</p>
          <h2 className="mt-5 text-h2">{dict.inspiration.title}</h2>
        </div>
        <p className="reveal max-w-xs text-[17px] text-muted">{dict.inspiration.line}</p>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:mt-20 lg:grid-cols-12 lg:gap-x-10">
        <figure className="reveal lg:col-span-5">
          <div className="zoom relative aspect-[4/5] overflow-hidden rounded-card bg-beige">
            <Photo image={images.bride} alt={s.classic.alt} sizes="(min-width: 1024px) 40vw, 50vw" />
          </div>
          <figcaption className="mt-5 font-serif text-[22px] leading-tight sm:text-[28px]">{s.classic.title}</figcaption>
        </figure>
        <figure className="reveal pt-16 sm:pt-24 lg:col-span-4 lg:pt-40">
          <div className="zoom relative aspect-[4/5] overflow-hidden rounded-card bg-beige">
            <Photo image={images.ceremony} alt={s.garden.alt} sizes="(min-width: 1024px) 32vw, 50vw" />
          </div>
          <figcaption className="mt-5 font-serif text-[22px] leading-tight sm:text-[28px]">{s.garden.title}</figcaption>
        </figure>

        <ol className="col-span-2 self-center border-t border-line lg:col-span-3">
          {moods.map((m, i) => (
            <li key={m.title} className="reveal border-b border-line py-6">
              <span className="text-[12px] tracking-[0.2em] text-muted lining-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-2 block font-serif text-[26px] leading-tight">{m.title}</span>
              <span className="mt-1 block text-[14px] text-muted">{m.line}</span>
            </li>
          ))}
        </ol>
      </div>
      </div>
    </section>
  );
}

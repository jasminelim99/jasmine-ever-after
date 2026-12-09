import type { Dictionary } from "@/i18n/dictionaries";
import { inspirationPhotos } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

const moods = ["classic", "minimal", "garden", "luxury"] as const;

/** The four wedding moods, each with its own venue photograph, set like a magazine spread. */
export function Inspiration({ dict }: { dict: Dictionary }) {
  const s = dict.inspiration.styles;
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

        <ol className="mt-14 grid gap-y-14 sm:grid-cols-2 sm:gap-x-6 lg:mt-20 lg:gap-x-12 lg:gap-y-20">
          {moods.map((key, i) => {
            const m = s[key];
            return (
              <li key={key} className={i % 2 ? "reveal sm:mt-20 lg:mt-32" : "reveal"}>
                <figure>
                  <div className="zoom relative aspect-[16/9] overflow-hidden rounded-card bg-beige shadow-paper">
                    <Photo image={inspirationPhotos[key]} alt={m.alt} sizes="(min-width: 1320px) 610px, (min-width: 640px) 50vw, 100vw" />
                  </div>
                  <figcaption className="mt-6 flex items-baseline gap-5">
                    <span className="text-[12px] tracking-[0.2em] text-muted lining-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-serif text-[26px] leading-tight sm:text-[30px]">{m.title}</span>
                      <span className="mt-1.5 block text-[15px] text-muted">{m.line}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

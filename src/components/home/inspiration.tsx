import type { Dictionary } from "@/i18n/dictionaries";
import { inspirationPhotos } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

const moods = ["classic", "minimal", "garden", "luxury"] as const;

/**
 * The four wedding moods. On desktop the title stays pinned on the left while the venue
 * photographs pass on the right, each settling into its frame as it arrives. On phones and
 * tablets the title sits above the photographs.
 */
export function Inspiration({ dict }: { dict: Dictionary }) {
  const s = dict.inspiration.styles;
  return (
    <section id="inspiration" className="bg-paper">
      <div className="mx-auto grid max-w-[1320px] gap-y-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-x-20 lg:py-36">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="reveal text-h2">{dict.inspiration.title}</h2>
          <p className="reveal mt-5 max-w-xs text-[17px] leading-relaxed text-muted">{dict.inspiration.line}</p>
          <div aria-hidden="true" className="mt-10 hidden h-px w-24 bg-taupe lg:block" />
        </div>

        <ol className="grid gap-y-14 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1 lg:gap-y-24">
          {moods.map((key) => {
            const m = s[key];
            return (
              <li key={key}>
                <figure>
                  <div className="settle zoom relative aspect-[16/9] overflow-hidden rounded-card bg-beige shadow-paper">
                    <Photo image={inspirationPhotos[key]} alt={m.alt} sizes="(min-width: 1320px) 760px, (min-width: 1024px) 58vw, (min-width: 640px) 50vw, 100vw" />
                  </div>
                  <figcaption className="mt-6">
                    <span className="block font-serif text-[26px] leading-tight sm:text-[30px]">{m.title}</span>
                    <span className="mt-1.5 block text-[15px] text-muted">{m.line}</span>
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

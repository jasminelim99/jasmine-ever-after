import type { Dictionary } from "@/i18n/dictionaries";
import { images } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

const art = [images.howTell, images.howOrganise, images.howEnjoy];
const offset = ["lg:mt-0", "lg:mt-28", "lg:mt-56"];

/** Three steps as a descending staircase of photographs. */
export function HowItWorks({ dict }: { dict: Dictionary }) {
  return (
    <section className="bg-paper py-24 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <h2 className="reveal text-h2">{dict.how.title}</h2>
        <ol className="mt-14 grid gap-14 sm:grid-cols-3 sm:gap-6 lg:mt-16 lg:gap-10">
          {dict.how.steps.map((s, i) => (
            <li key={s.title} className={offset[i]}>
              <div className="curtain zoom relative aspect-[4/5] overflow-hidden rounded-card bg-beige">
                <Photo image={art[i]} alt={s.alt} sizes="(min-width: 640px) 33vw, 100vw" />
              </div>
              <div className="reveal mt-7 flex gap-5">
                <span aria-hidden="true" className="font-serif text-[64px] leading-[0.8] font-light text-taupe">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-h3">{s.title}</h3>
                  <p className="mt-2 text-[15px] text-muted">{s.line}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import type { Dictionary } from "@/i18n/dictionaries";
import { images } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

const pictures = [images.howTell, images.howOrganise, images.howEnjoy];
const numerals = ["I", "II", "III"];

/** Three staggered photographs, each with one short line. */
export function HowItWorks({ dict }: { dict: Dictionary }) {
  return (
    <section className="bg-cream">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-32">
        <h2 className="reveal text-h2 text-center">{dict.how.title}</h2>
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8 lg:gap-12">
          {dict.how.steps.map((s, i) => (
            <li key={s.title} className={`reveal ${i === 1 ? "md:mt-20" : ""}`}>
              <div className="zoom relative aspect-[4/5] overflow-hidden rounded-card">
                <Photo image={pictures[i]} alt={s.alt} sizes="(min-width: 768px) 32vw, 100vw" />
              </div>
              <div className="mt-6 flex gap-5">
                <span aria-hidden="true" className="font-serif text-[40px] leading-none text-taupe italic">{numerals[i]}</span>
                <div>
                  <h3 className="text-[26px] leading-tight">{s.title}</h3>
                  <p className="mt-2 text-[16px] text-brown">{s.line}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import type { Dictionary } from "@/i18n/dictionaries";
import { SwanArt } from "@/components/swan";

/** A quiet introduction to the brand's swan: the artwork beside a short note and four values. */
export function BrandSwan({ dict }: { dict: Dictionary }) {
  const m = dict.mascot;
  return (
    <section className="bg-[radial-gradient(ellipse_at_30%_50%,#f8ece6_0%,transparent_58%),linear-gradient(180deg,var(--color-cream)_0%,var(--color-ivory)_100%)]">
      <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-5 py-20 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14 lg:py-28">
        <div className="reveal mx-auto w-full max-w-[300px] md:max-w-[420px]">
          <SwanArt alt={m.alt} sizes="(min-width: 768px) 420px, 300px" className="swan-in" />
        </div>
        <div className="reveal text-center md:text-left">
          <p className="eyebrow eyebrow-center md:after:hidden">{m.eyebrow}</p>
          <h2 className="mt-5 text-h2">{m.title}</h2>
          <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed text-muted md:mx-0">{m.line}</p>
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

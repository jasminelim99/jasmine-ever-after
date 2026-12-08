import clsx from "clsx";
import { Flower2, Gem, ScrollText } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { photoSlots } from "@/lib/images";
import { PhotoSlot } from "@/components/ui/photo-slot";

const steps = [
  { slot: photoSlots.rings, icon: Gem },
  { slot: photoSlots.stationery, icon: ScrollText },
  { slot: photoSlots.florals, icon: Flower2 },
];
const offset = ["lg:mt-0", "lg:mt-24", "lg:mt-48"];

/**
 * Three steps. Until the step photographs are supplied (see `photoSlots`) the section is set in
 * type: oversized numerals, a small medallion and a hairline. With photographs it becomes a
 * descending staircase of framed images.
 */
export function HowItWorks({ dict }: { dict: Dictionary }) {
  const withPhotos = steps.every((s) => s.slot);
  return (
    <section className="bg-ivory py-24 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="reveal">
          <p className="eyebrow">{dict.eyebrows.how}</p>
          <h2 className="mt-5 text-h2">{dict.how.title}</h2>
        </div>
        <ol className={clsx("grid gap-12 sm:grid-cols-3 sm:gap-8 lg:gap-14", withPhotos ? "mt-14 lg:mt-16" : "mt-14 lg:mt-20")}>
          {dict.how.steps.map((s, i) => {
            const Icon = steps[i].icon;
            return withPhotos ? (
              <li key={s.title} className={offset[i]}>
                <PhotoSlot image={steps[i].slot} alt={s.title} icon={Icon} sizes="(min-width: 640px) 33vw, 100vw" className="curtain aspect-[16/11] sm:aspect-[4/5]" />
                <div className="reveal mt-7 flex gap-5">
                  <span aria-hidden="true" className="font-serif text-[56px] leading-[0.8] font-light text-taupe lining-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="border-l border-line pl-5">
                    <h3 className="text-h3">{s.title}</h3>
                    <p className="mt-2 text-[16px] text-muted">{s.line}</p>
                  </div>
                </div>
              </li>
            ) : (
              <li key={s.title} className="reveal">
                <div className="flex items-end justify-between gap-4">
                  <span aria-hidden="true" className="font-serif text-[clamp(5.5rem,9vw,8.5rem)] leading-[0.8] font-light text-taupe lining-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden="true"
                    className="mb-2 flex size-16 items-center justify-center rounded-full border border-paper bg-[radial-gradient(circle_at_30%_25%,var(--color-paper),var(--color-champagne))] shadow-[0_14px_30px_-18px_rgb(81_68_59/0.45)]"
                  >
                    <Icon size={24} strokeWidth={1.25} className="text-brown/75" />
                  </span>
                </div>
                <div aria-hidden="true" className="mt-8 h-px w-full bg-[linear-gradient(90deg,var(--color-taupe),transparent)]" />
                <h3 className="mt-7 text-h3">{s.title}</h3>
                <p className="mt-3 max-w-xs text-[16px] text-muted">{s.line}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

import { Flower2, Gem, ScrollText } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { photoSlots } from "@/lib/images";
import { PhotoSlot } from "@/components/ui/photo-slot";

const steps = [
  { slot: photoSlots.rings, icon: Gem, offset: "lg:mt-0" },
  { slot: photoSlots.stationery, icon: ScrollText, offset: "lg:mt-24" },
  { slot: photoSlots.florals, icon: Flower2, offset: "lg:mt-48" },
];

/** Three steps descending like a staircase, each with a frame ready for its photograph. */
export function HowItWorks({ dict }: { dict: Dictionary }) {
  return (
    <section className="bg-ivory py-24 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="reveal">
          <p className="eyebrow">{dict.eyebrows.how}</p>
          <h2 className="mt-5 text-h2">{dict.how.title}</h2>
        </div>
        <ol className="mt-14 grid gap-14 sm:grid-cols-3 sm:gap-6 lg:mt-16 lg:gap-12">
          {dict.how.steps.map((s, i) => (
            <li key={s.title} className={steps[i].offset}>
              <PhotoSlot
                image={steps[i].slot}
                alt={s.title}
                icon={steps[i].icon}
                sizes="(min-width: 640px) 33vw, 100vw"
                className="curtain aspect-[16/11] sm:aspect-[4/5]"
              />
              <div className="reveal mt-7 flex gap-5">
                <span aria-hidden="true" className="font-serif text-[56px] leading-[0.8] font-light text-taupe lining-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="border-l border-line pl-5">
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

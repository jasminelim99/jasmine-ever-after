import clsx from "clsx";
import type { Dictionary } from "@/i18n/dictionaries";
import { images, type SiteImage } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

/** An asymmetric gallery: one tall portrait, two companions, one wide frame beneath. */
export function Inspiration({ dict }: { dict: Dictionary }) {
  const s = dict.inspiration.styles;
  const tiles: { key: string; title: string; line: string; alt: string; image: SiteImage; cls: string; frame: string; sizes: string }[] = [
    { key: "classic", ...s.classic, image: images.styleClassic, cls: "col-span-2 lg:col-span-5 lg:row-span-2", frame: "aspect-[4/5] lg:aspect-auto lg:flex-1", sizes: "(min-width: 1024px) 40vw, 100vw" },
    { key: "minimal", ...s.minimal, image: images.styleMinimal, cls: "lg:col-span-4", frame: "aspect-[3/4]", sizes: "(min-width: 1024px) 32vw, 50vw" },
    { key: "garden", ...s.garden, image: images.styleGarden, cls: "lg:col-span-3", frame: "aspect-[3/4]", sizes: "(min-width: 1024px) 24vw, 50vw" },
    { key: "luxury", ...s.luxury, image: images.styleLuxury, cls: "col-span-2 lg:col-span-7", frame: "aspect-[16/10] lg:aspect-[16/8]", sizes: "(min-width: 1024px) 56vw, 100vw" },
  ];
  return (
    <section id="inspiration" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-36">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 className="reveal text-h2">{dict.inspiration.title}</h2>
        <p className="reveal max-w-xs text-[17px] text-muted">{dict.inspiration.line}</p>
      </div>
      <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-20 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
        {tiles.map((t) => (
          <figure key={t.key} className={clsx("reveal flex flex-col", t.cls)}>
            <div className={clsx("zoom relative overflow-hidden rounded-card bg-beige", t.frame)}>
              <Photo image={t.image} alt={t.alt} sizes={t.sizes} />
            </div>
            <figcaption className="mt-5">
              <span className="block font-serif text-[24px] leading-tight sm:text-[28px]">{t.title}</span>
              <span className="mt-1 block text-[14px] text-muted">{t.line}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

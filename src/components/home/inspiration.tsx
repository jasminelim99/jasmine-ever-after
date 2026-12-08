import type { Dictionary } from "@/i18n/dictionaries";
import { images, type SiteImage } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

/** An editorial gallery: one large frame, one tall, two small. */
export function Inspiration({ dict }: { dict: Dictionary }) {
  const s = dict.inspiration.styles;
  const tiles: { key: string; title: string; alt: string; image: SiteImage; cls: string; sizes: string }[] = [
    { key: "classic", ...s.classic, image: images.styleClassic, cls: "col-span-2 aspect-[4/5] md:row-span-2 md:aspect-auto", sizes: "(min-width: 768px) 50vw, 100vw" },
    { key: "minimal", ...s.minimal, image: images.styleMinimal, cls: "aspect-[3/4] md:row-span-2 md:aspect-auto", sizes: "(min-width: 768px) 25vw, 50vw" },
    { key: "garden", ...s.garden, image: images.styleGarden, cls: "aspect-[3/4] md:aspect-auto", sizes: "(min-width: 768px) 25vw, 50vw" },
    { key: "luxury", ...s.luxury, image: images.styleLuxury, cls: "col-span-2 aspect-[16/10] md:col-span-1 md:aspect-auto", sizes: "(min-width: 768px) 25vw, 100vw" },
  ];
  return (
    <section id="inspiration" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-32">
      <div className="reveal flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-h2">{dict.inspiration.title}</h2>
        <p className="text-[17px] text-brown">{dict.inspiration.line}</p>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:h-[min(78vh,720px)] md:grid-cols-4 md:grid-rows-2">
        {tiles.map((t) => (
          <figure key={t.key} className={`reveal zoom group relative overflow-hidden rounded-card ${t.cls}`}>
            <Photo image={t.image} alt={t.alt} sizes={t.sizes} />
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgb(41_37_34/0.55),transparent_45%)]" />
            <figcaption className="absolute inset-x-0 bottom-0 p-4 font-serif text-[20px] leading-tight text-ivory sm:p-6 sm:text-[30px]">
              {t.title}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

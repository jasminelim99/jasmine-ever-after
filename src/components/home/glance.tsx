import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { images } from "@/lib/images";
import { Photo } from "@/components/ui/photo";
import { GlancePreview } from "./glance-preview";

export function Glance({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const g = dict.glance;
  return (
    <section id="glance" className="mx-auto max-w-[1320px] px-5 pt-24 pb-24 sm:px-8 lg:pt-36 lg:pb-32">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-0">
        <div className="reveal">
          <h2 className="text-h2">{g.title}</h2>
          <p className="mt-4 max-w-[26rem] text-[17px] text-brown">{g.line}</p>
          <div className="zoom relative mt-10 aspect-[4/3] overflow-hidden rounded-card lg:mr-[-12%] lg:aspect-[5/6]">
            <Photo image={images.glance} alt={g.alt} sizes="(min-width: 1024px) 45vw, 100vw" />
          </div>
        </div>
        <div className="reveal relative lg:pl-0">
          <GlancePreview locale={locale} labels={g} />
        </div>
      </div>
    </section>
  );
}

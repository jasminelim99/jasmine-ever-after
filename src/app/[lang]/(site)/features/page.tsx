import type { Metadata } from "next";
import clsx from "clsx";
import { ArrowRight, Check } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { featureIds, href, planPath } from "@/i18n/paths";
import { Photo } from "@/components/ui/photo";
import { featurePhotos } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Glance } from "@/components/home/glance";
import { Vendors } from "@/components/home/vendors";
import { Assistant } from "@/components/home/assistant";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.pages.features.title} · ${dict.brand}` };
}

export default async function FeaturesPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <section className="mx-auto max-w-[1320px] px-5 pt-20 pb-10 sm:px-8 lg:pt-28">
        <h1 className="rise text-display">{dict.pages.features.title}</h1>
        <p className="rise rise-2 mt-5 max-w-md text-[18px] text-muted">{dict.pages.features.line}</p>
      </section>
      <Glance locale={locale} dict={dict} />
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
        {featureIds.map((id, i) => {
          const f = dict.features[id];
          return (
            <article
              key={id}
              id={id}
              className="grid scroll-mt-28 items-center gap-10 border-t border-line py-14 md:grid-cols-2 md:gap-16 lg:py-20"
            >
              <div
                className={clsx(
                  "reveal relative aspect-square w-full overflow-hidden rounded-card bg-beige shadow-paper md:max-w-[560px]",
                  i % 2 ? "md:order-2 md:justify-self-end" : "md:justify-self-start",
                )}
              >
                <Photo
                  image={featurePhotos[id]}
                  alt={dict.pages.features.photoAlt[id]}
                  sizes="(min-width: 768px) 560px, 100vw"
                />
              </div>
              <div className="reveal">
                <h2 className="text-h2">{f.title}</h2>
                <p className="mt-4 text-[18px] text-muted">{f.line}</p>
                <ul className="mt-7 space-y-3">
                  {f.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[16px]">
                      <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
                <ButtonLink href={href(locale, planPath[id])} variant="outline" className="group mt-9">
                  {dict.pages.features.open.replace("{name}", f.title)}
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1" />
                </ButtonLink>
              </div>
            </article>
          );
        })}
      </div>
      <Vendors locale={locale} dict={dict} />
      <Assistant locale={locale} dict={dict} />
    </>
  );
}

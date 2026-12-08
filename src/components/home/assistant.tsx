import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";
import { AssistantDemo } from "./assistant-demo";

export function Assistant({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const a = dict.assistant;
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
        <div className="reveal relative order-2 lg:order-1">
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-card md:block">
            <Photo image={images.assistant} alt={a.alt} sizes="(min-width: 1024px) 55vw, 100vw" />
          </div>
          <div className="md:absolute md:inset-x-[8%] md:-bottom-10">
            <AssistantDemo labels={a} />
          </div>
        </div>
        <div className="reveal order-1 lg:order-2">
          <h2 className="text-h2">{a.title}</h2>
          <p className="mt-4 max-w-[26rem] text-[17px] text-brown">{a.line}</p>
          <ButtonLink href={href(locale, "/signup")} className="mt-9">
            {a.cta}
            <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

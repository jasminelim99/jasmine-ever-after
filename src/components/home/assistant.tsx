import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";
import { AssistantDemo } from "./assistant-demo";

/** The assistant introduced over a bright tablescape, with a short, clearly labelled demo. */
export function Assistant({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const a = dict.assistant;
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Photo image={images.assistant} alt={a.alt} sizes="100vw" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(247_243_236/0.96)_0%,rgb(247_243_236/0.86)_38%,rgb(247_243_236/0.25)_75%)] max-lg:bg-ivory/80" />
      </div>
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-24 sm:px-8 lg:min-h-[760px] lg:grid-cols-2 lg:gap-20 lg:py-32">
        <div>
          <h2 className="reveal text-h2">{a.title}</h2>
          <p className="reveal mt-5 max-w-md text-[17px] text-muted">{a.line}</p>
          <div className="reveal mt-10">
            <ButtonLink href={href(locale, "/plan/assistant")} className="group">
              {a.cta}
              <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1" />
            </ButtonLink>
          </div>
        </div>
        <div className="reveal lg:justify-self-end">
          <AssistantDemo labels={a} />
        </div>
      </div>
    </section>
  );
}

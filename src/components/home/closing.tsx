import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

/** Full-width farewell: bright sea light, a single sentence, one button. */
export function Closing({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const c = dict.closing;
  return (
    <section className="relative isolate flex min-h-[88svh] items-start overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Photo image={images.closing} alt={c.alt} sizes="100vw" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(247_243_236/0.85)_0%,rgb(247_243_236/0.35)_38%,transparent_60%)]" />
      </div>
      <div className="mx-auto w-full max-w-[1320px] px-5 pt-24 text-center sm:px-8 lg:pt-32">
        <h2 className="reveal mx-auto max-w-5xl text-mega">{c.title}</h2>
        <div className="reveal mt-10">
          <ButtonLink href={href(locale, "/plan")}>{c.cta}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

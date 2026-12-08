import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

/** Full-bleed closing photograph with the headline set in the sky. */
export function Closing({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const c = dict.closing;
  return (
    <section className="relative isolate flex min-h-[78svh] items-start justify-center overflow-hidden">
      <Photo image={images.closing} alt={c.alt} sizes="100vw" className="-z-10" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-1/2 bg-[linear-gradient(180deg,rgb(248_245_240/0.55),transparent)]" />
      <div className="reveal px-5 pt-[14svh] text-center">
        <h2 className="text-display text-charcoal">{c.title}</h2>
        <ButtonLink href={href(locale, "/signup")} className="mt-9">
          {c.cta}
        </ButtonLink>
      </div>
    </section>
  );
}

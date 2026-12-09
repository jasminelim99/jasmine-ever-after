import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

/** The farewell: one sentence, one button, and the ceremony aisle framed as an arch. */
export function Closing({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const c = dict.closing;
  return (
    <section className="overflow-hidden bg-[linear-gradient(180deg,var(--color-ivory),var(--color-champagne))] pt-24 lg:pt-36">
      <div className="mx-auto max-w-[1320px] px-5 text-center sm:px-8">
        <div className="reveal">
          <p className="eyebrow eyebrow-center">{dict.eyebrows.closing}</p>
          <h2 className="mt-5 mx-auto max-w-5xl text-mega">{c.title}</h2>
        </div>
        <div className="reveal mt-10">
          <ButtonLink href={href(locale, "/assessment")}>{c.cta}</ButtonLink>
        </div>
        <div className="curtain relative mx-auto mt-16 aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-t-full lg:mt-20">
          <Photo image={images.ceremony} alt={c.alt} sizes="(min-width: 640px) 520px, 100vw" />
        </div>
      </div>
    </section>
  );
}

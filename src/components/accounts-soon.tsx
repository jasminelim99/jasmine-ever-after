import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { images } from "@/lib/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Photo } from "@/components/ui/photo";

/** Log in and sign up until accounts exist: an honest note and a way to begin on this device. */
export async function AccountsSoon() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const a = dict.pages.accounts;
  return (
    <section className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 pt-12 pb-28 sm:px-8 md:grid-cols-2 lg:gap-20 lg:pt-20">
      <div className="unveil relative aspect-[4/5] overflow-hidden rounded-card bg-beige max-md:order-2">
        <Photo image={images.bride} alt={a.alt} sizes="(min-width: 768px) 50vw, 100vw" eager />
      </div>
      <div>
        <h1 className="rise text-display">{a.title}</h1>
        <p className="rise rise-2 mt-6 max-w-md text-[17px] leading-relaxed text-muted">{a.body}</p>
        <div className="rise rise-3 mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <ButtonLink href={href(locale, "/plan")}>{a.plan}</ButtonLink>
          <ButtonLink href={href(locale)} variant="quiet">
            {a.back}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

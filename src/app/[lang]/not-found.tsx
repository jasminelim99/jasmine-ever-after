import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { ButtonLink } from "@/components/ui/button-link";

export default async function NotFound() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <section className="flex min-h-[70svh] flex-col items-center justify-center px-5 text-center">
      <h1 className="text-h2">{dict.pages.notFound.title}</h1>
      <ButtonLink href={href(locale)} variant="outline" className="mt-8">
        {dict.pages.notFound.back}
      </ButtonLink>
    </section>
  );
}

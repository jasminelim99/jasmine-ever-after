import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { SimplePage } from "@/components/simple-page";
import { ButtonLink } from "@/components/ui/button-link";

/** Placeholder until accounts are built in Stage 3. */
export default async function Page() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <SimplePage title={dict.pages.accounts.title}>
      <p>{dict.pages.accounts.body}</p>
      <ButtonLink href={href(locale)} variant="outline" className="mt-4">
        {dict.pages.accounts.back}
      </ButtonLink>
    </SimplePage>
  );
}

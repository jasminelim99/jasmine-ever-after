import { getDictionary } from "@/i18n/dictionaries";
import { business } from "@/lib/business";
import { SimplePage } from "@/components/simple-page";

/** No terms are invented: the page says they are being finalised and how to reach us. */
export default async function Page() {
  const dict = await getDictionary();
  const t = dict.pages.terms;
  return (
    <SimplePage title={t.title}>
      <p>{t.body}</p>
      <p>
        {t.contact}{" "}
        <a href={business.mailHref} className="ink-link break-all text-brown">{business.email}</a>
        {" · "}
        <span className="whitespace-nowrap">
          WhatsApp <a href={business.telHref} className="ink-link text-brown lining-nums">{business.phone}</a>
        </span>
      </p>
    </SimplePage>
  );
}

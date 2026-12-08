import { formatPhone, normalisePhone } from "@/lib/enquiry/phone";
import type { Locale } from "@/i18n/config";

/**
 * Jasmine Ever After's confirmed business details: the one place to change them.
 * Every page (contact, footer, assessment, WhatsApp buttons, privacy policy) reads from here.
 */
const details = {
  brand: "Jasmine Ever After",
  /** As the owner writes it; also used for the click-to-chat link. */
  phone: "018-204 4589",
  email: "shopcjasmine@gmail.com",
  address: {
    en: "Old Klang Road, Kuala Lumpur, Malaysia",
    zh: "马来西亚吉隆坡旧巴生路（Old Klang Road）",
  } satisfies Record<Locale, string>,
};

const whatsapp = normalisePhone(details.phone);
if (!whatsapp) throw new Error(`business.phone is not a valid phone number: ${details.phone}`);

export const business = {
  ...details,
  /** International digits for wa.me links, e.g. 60182044589. */
  whatsapp,
  /** "+60 18-204 4589" */
  phoneInternational: formatPhone(whatsapp),
  telHref: `tel:+${whatsapp}`,
  mailHref: `mailto:${details.email}`,
};

/** A WhatsApp click-to-chat link to the business, optionally with a message typed in (nothing is sent until the person taps Send). */
export function businessWhatsappHref(text?: string): string {
  return `https://wa.me/${business.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

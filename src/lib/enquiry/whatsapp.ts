import type { EnquiryInput } from "./schema";
import { formatPhone } from "./phone";

/** Words the message needs, in the couple's language (from dict.assessment). */
export type MessageLabels = {
  greeting: string;
  /** ": " in English, "：" in Chinese. */
  colon: string;
  sections: { about: string; wedding: string; needs: string; budget: string };
  fields: Record<
    "bride" | "groom" | "whatsapp" | "email" | "location" | "date" | "celebration" | "guests" | "venue" | "services" | "styles" | "budget" | "status" | "notes" | "reference",
    string
  >;
  undecided: string;
  none: string;
  options: {
    celebration: Record<string, string>;
    services: Record<string, string>;
    styles: Record<string, string>;
    budget: Record<string, string>;
    planningStatus: Record<string, string>;
  };
};

/** The neatly formatted text a couple sends to the business on WhatsApp. */
export function buildWhatsAppMessage(e: EnquiryInput, l: MessageLabels, opts: { reference?: string; formatDate: (iso: string) => string }): string {
  const f = l.fields;
  const line = (label: string, value: string) => `${label}${l.colon}${value}`;
  const list = (values: string[]) => (values.length ? values.map((v) => `• ${v}`).join("\n") : l.none);
  const celebration = e.celebration === "other" && e.celebrationOther ? e.celebrationOther : l.options.celebration[e.celebration];

  const blocks = [
    l.greeting,
    [`*${l.sections.about}*`, line(f.bride, e.brideName), line(f.groom, e.groomName), line(f.whatsapp, formatPhone(e.whatsapp)), line(f.email, e.email ?? l.none)].join("\n"),
    [
      `*${l.sections.wedding}*`,
      line(f.location, e.location),
      line(f.date, e.weddingDate ? opts.formatDate(e.weddingDate) : l.undecided),
      line(f.celebration, celebration),
      line(f.guests, String(e.guests)),
      line(f.venue, e.venue ?? l.none),
    ].join("\n"),
    [`*${l.sections.needs}*`, `${f.services}${l.colon.trim()}`, list(e.services.map((s) => l.options.services[s])), `${f.styles}${l.colon.trim()}`, list(e.styles.map((s) => l.options.styles[s]))].join("\n"),
    [`*${l.sections.budget}*`, line(f.budget, l.options.budget[e.budget]), line(f.status, l.options.planningStatus[e.planningStatus]), line(f.notes, e.notes ?? l.none)].join("\n"),
  ];
  if (opts.reference) blocks.push(line(f.reference, opts.reference));
  return blocks.join("\n\n");
}

/** WhatsApp click-to-chat link. Opening it only prepares the message; the customer still taps Send. */
export function whatsappLink(number: string, text?: string): string {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

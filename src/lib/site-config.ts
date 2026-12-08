import { normalisePhone } from "@/lib/enquiry/phone";

/**
 * Business details that change per deployment. Nothing here is invented:
 * when a value isn't configured the site says so instead of guessing.
 *
 * NEXT_PUBLIC_WHATSAPP_NUMBER — the business WhatsApp number, international form
 * (e.g. +60 12-345 6789). It is read at build time, so rebuild after changing it.
 */
export const whatsappBusinessNumber: string | null = normalisePhone(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "");

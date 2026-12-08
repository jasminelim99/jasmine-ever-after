import { normalisePhone } from "@/lib/enquiry/phone";
import type { Package } from "./types";

type Read = (name: string) => string;
export type PackageErrors = Partial<Record<"nameEn" | "nameZh" | "price", string>>;
export type CustomerErrors = Partial<Record<"name" | "whatsapp" | "email" | "packageId", string>>;

/** Whole ringgit between RM1 and RM1,000,000; commas and "RM" are allowed when typing. */
export function parseRM(input: string): number | null {
  const s = input.replace(/rm|,|\s/gi, "");
  if (!/^\d{1,7}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= 1_000_000 ? n : null;
}

export function packageFromForm(read: Read, current: Package): { value: Package; errors: PackageErrors } {
  const errors: PackageErrors = {};
  const nameEn = read("nameEn").trim();
  const nameZh = read("nameZh").trim();
  const price = parseRM(read("price"));
  if (!nameEn || nameEn.length > 40) errors.nameEn = "name";
  if (!nameZh || nameZh.length > 40) errors.nameZh = "name";
  if (price === null) errors.price = "price";
  return {
    value: { ...current, name: { en: nameEn, zh: nameZh }, price: price ?? current.price, enabled: read("enabled") === "on" },
    errors,
  };
}

export function customerFromForm(read: Read, packageIds: string[]) {
  const errors: CustomerErrors = {};
  const name = read("name").trim();
  const whatsapp = normalisePhone(read("whatsapp"));
  const email = read("email").trim();
  const packageId = read("packageId");
  if (!name || name.length > 120) errors.name = "name";
  if (!whatsapp) errors.whatsapp = "whatsapp";
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) errors.email = "email";
  if (packageId && !packageIds.includes(packageId)) errors.packageId = "packageId";
  return {
    value: {
      name,
      whatsapp: whatsapp ?? "",
      email: email || null,
      packageId: packageId || null,
      notes: read("notes").trim().slice(0, 2000) || null,
    },
    errors,
  };
}

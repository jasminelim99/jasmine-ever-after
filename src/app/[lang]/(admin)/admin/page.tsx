import { redirect } from "next/navigation";
import { getLocale } from "@/i18n/dictionaries";

export default async function AdminHome() {
  redirect(`/${await getLocale()}/admin/enquiries`);
}

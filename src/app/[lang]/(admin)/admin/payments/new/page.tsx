import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { isAdmin } from "@/lib/admin/session";
import { getStore } from "@/lib/enquiry/store";
import { formatPhone } from "@/lib/enquiry/phone";
import { getPackageStore } from "@/lib/packages/store";
import { formatRM } from "@/lib/packages/types";
import { CustomerForm, type CustomerFormValues } from "@/components/admin/customer-form";
import { Tabs } from "../../enquiries/guard";

type Props = PageProps<"/[lang]/admin/payments/new">;

export default function NewRecordPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <NewRecord searchParams={searchParams} />
    </Suspense>
  );
}

async function NewRecord({ searchParams }: { searchParams: Props["searchParams"] }) {
  const [locale, dict, sp] = await Promise.all([getLocale(), getDictionary(), searchParams]);
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const t = dict.admin.pay;
  const store = getPackageStore();
  if (!store.editable) redirect(href(locale, "/admin/payments"));
  const packages = await store.listPackages();

  // Started from a wedding assessment: fill in what the couple already gave us.
  const enquiryId = typeof sp.enquiry === "string" ? sp.enquiry : "";
  const enquiry = enquiryId ? await getStore()?.get(enquiryId).catch(() => null) : null;
  const values: CustomerFormValues = enquiry
    ? { enquiryId: enquiry.id, name: `${enquiry.brideName} & ${enquiry.groomName}`, whatsapp: formatPhone(enquiry.whatsapp), email: enquiry.email ?? "", packageId: "", notes: "" }
    : { name: "", whatsapp: "", email: "", packageId: "", notes: "" };

  return (
    <>
      <Tabs locale={locale} dict={dict} active="payments" />
      <Link href={href(locale, "/admin/payments")} className="inline-flex min-h-10 items-center gap-2 text-[14px] text-muted hover:text-brown">
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
        {t.back}
      </Link>
      <h1 className="mt-4 text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[1.04]">{t.new}</h1>
      {enquiry && <p className="mt-2 text-[14px] text-muted lining-nums">{t.fromEnquiry} · {enquiry.reference}</p>}
      <section className="mt-8 max-w-2xl rounded-card border border-line bg-paper p-6 shadow-paper sm:p-8">
        <CustomerForm
          locale={locale}
          t={t}
          values={values}
          packages={packages.map((p) => ({ id: p.id, label: `${p.name[locale]} · ${formatRM(p.price)}` }))}
        />
      </section>
    </>
  );
}

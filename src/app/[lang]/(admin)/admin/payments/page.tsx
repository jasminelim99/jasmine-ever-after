import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import clsx from "clsx";
import { Plus, Search } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { intlLocale } from "@/i18n/config";
import { isAdmin } from "@/lib/admin/session";
import { formatPhone } from "@/lib/enquiry/phone";
import { getPackageStore } from "@/lib/packages/store";
import { formatRM, isPaymentStatus, paymentStatuses, type CustomerPackage, type Package } from "@/lib/packages/types";
import { Notice, PaymentPill, adminControl } from "@/components/admin/ui";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { LogoutButton, Tabs } from "../enquiries/guard";

type Props = PageProps<"/[lang]/admin/payments">;

export default function PaymentsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <Payments searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => ((Array.isArray(v) ? v[0] : v) ?? "").slice(0, 100);

async function Payments({ searchParams }: { searchParams: Props["searchParams"] }) {
  const [locale, dict, sp] = await Promise.all([getLocale(), getDictionary(), searchParams]);
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const t = dict.admin.pay;
  const store = getPackageStore();
  const header = (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div>
        <h1 className="text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[1.04]">{t.title}</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-muted">{t.line}</p>
      </div>
      <div className="flex items-center gap-3">
        {store.editable && (
          <Link href={href(locale, "/admin/payments/new")} className={`${buttonBase} ${buttonStyles.solid} min-h-10 px-5 text-[14px]`}>
            <Plus size={16} strokeWidth={1.6} aria-hidden="true" />
            {t.new}
          </Link>
        )}
        <LogoutButton locale={locale} label={dict.admin.logout} />
      </div>
    </div>
  );
  if (!store.editable) {
    return (
      <>
        <Tabs locale={locale} dict={dict} active="payments" />
        {header}
        <div className="mt-8"><Notice title={t.noStorage} tone="warn" /></div>
      </>
    );
  }

  const status = isPaymentStatus(sp.status) ? sp.status : undefined;
  const q = one(sp.q).trim();
  let records: CustomerPackage[];
  let packages: Package[];
  try {
    [records, packages] = await Promise.all([store.listCustomers({ status, q }), store.listPackages()]);
  } catch (error) {
    console.error("[payments] load failed", error instanceof Error ? error.message : error);
    return (
      <>
        <Tabs locale={locale} dict={dict} active="payments" />
        {header}
        <div className="mt-8"><Notice title={dict.admin.storage.error} tone="warn" /></div>
      </>
    );
  }
  const base = href(locale, "/admin/payments");
  const stamp = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium" });
  const pkgName = (id: string | null) => packages.find((p) => p.id === id);
  const link = (s?: string) => `${base}${s || q ? `?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(q ? { q } : {}) })}` : ""}`;

  return (
    <>
      <Tabs locale={locale} dict={dict} active="payments" />
      {header}
      {store.kind === "local-file" && (
        <p className="mt-6 rounded-soft border border-dashed border-taupe bg-paper px-4 py-3 text-[13px] text-muted">{dict.admin.storage.localFile}</p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <nav aria-label={t.status} className="flex flex-wrap gap-2">
          {[undefined, ...paymentStatuses].map((s) => (
            <a
              key={s ?? "all"}
              href={link(s)}
              aria-current={status === s ? "page" : undefined}
              className={clsx(
                "inline-flex min-h-9 items-center rounded-full border px-3.5 text-[13px] transition-colors",
                status === s ? "border-brown bg-brown text-ivory" : "border-line bg-paper text-muted hover:border-gold hover:text-brown",
              )}
            >
              {s ? t.statuses[s] : t.all}
            </a>
          ))}
        </nav>
        <form action={base} className="flex w-full gap-2 sm:w-auto">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="pay-q" className="sr-only">{t.search}</label>
          <input id="pay-q" name="q" defaultValue={q} placeholder={t.search} className={clsx(adminControl, "sm:w-72")} />
          <button type="submit" className={`${buttonBase} ${buttonStyles.outline} min-h-11 px-4`} aria-label={t.find}>
            <Search size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </form>
      </div>

      {records.length === 0 ? (
        <p className="mt-8 rounded-card border border-line bg-paper p-8 text-center text-[15px] text-muted">{status || q ? t.noMatch : t.empty}</p>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-card border border-line bg-paper">
          {records.map((r) => {
            const pkg = pkgName(r.packageId);
            return (
              <li key={r.id}>
                <Link href={href(locale, `/admin/payments/${r.id}`)} className="grid gap-2 px-5 py-4 transition-colors hover:bg-champagne-soft/50 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-center sm:px-6">
                  <span>
                    <span className="block text-[16px] font-medium">{r.name}</span>
                    <span className="block text-[13px] text-muted lining-nums">
                      {formatPhone(r.whatsapp)}
                      {r.enquiryReference && ` · ${r.enquiryReference}`}
                    </span>
                  </span>
                  <span className="text-[14px] text-muted">
                    {pkg ? `${pkg.name[locale]} · ${formatRM(r.amountPaid ?? pkg.price)}` : t.fields.noPackage}
                    <span className="block text-[12px]">{t.updated} {stamp.format(new Date(r.updatedAt))}</span>
                  </span>
                  <PaymentPill status={r.status} label={t.statuses[r.status]} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

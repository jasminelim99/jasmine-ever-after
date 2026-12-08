import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import clsx from "clsx";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { intlLocale } from "@/i18n/config";
import { isAdmin } from "@/lib/admin/session";
import { formatPhone } from "@/lib/enquiry/phone";
import { getPackageStore } from "@/lib/packages/store";
import { formatRM, type CustomerPackage, type Package, type PaymentStatus } from "@/lib/packages/types";
import { Notice, PaymentPill, adminControl } from "@/components/admin/ui";
import { CustomerForm } from "@/components/admin/customer-form";
import { selectChevron } from "@/components/ui/select-chevron";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { Tabs } from "../../enquiries/guard";
import { setPaymentStatus } from "../actions";

type Props = PageProps<"/[lang]/admin/payments/[id]">;

export default function RecordPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <Record params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");
const card = "rounded-card border border-line bg-paper p-6";
const small = "inline-flex min-h-10 items-center justify-center rounded-full px-5 text-[14px]";

/** One button that moves the record to a status; the server checks whether the move is allowed. */
function Move({ locale, id, to, label, variant = "outline" }: { locale: string; id: string; to: PaymentStatus; label: string; variant?: "outline" | "solid" }) {
  return (
    <form action={setPaymentStatus}>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="to" value={to} />
      <button type="submit" className={clsx(buttonBase, buttonStyles[variant], small, "w-full")}>{label}</button>
    </form>
  );
}

async function Record({ params, searchParams }: { params: Props["params"]; searchParams: Props["searchParams"] }) {
  const [locale, dict, { id }, sp] = await Promise.all([getLocale(), getDictionary(), params, searchParams]);
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const t = dict.admin.pay;
  const s = t.steps;
  const store = getPackageStore();
  if (!store.editable) redirect(href(locale, "/admin/payments"));
  const back = (
    <Link href={href(locale, "/admin/payments")} className="inline-flex min-h-10 items-center gap-2 text-[14px] text-muted hover:text-brown">
      <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
      {t.back}
    </Link>
  );

  let r: CustomerPackage | null;
  let packages: Package[];
  try {
    [r, packages] = await Promise.all([store.getCustomer(id), store.listPackages()]);
  } catch (error) {
    console.error("[payments] read failed", error instanceof Error ? error.message : error);
    return <><Tabs locale={locale} dict={dict} active="payments" />{back}<div className="mt-6"><Notice title={dict.admin.storage.error} tone="warn" /></div></>;
  }
  if (!r) return <><Tabs locale={locale} dict={dict} active="payments" />{back}<div className="mt-6"><Notice title={t.notFound} /></div></>;

  const pkg = packages.find((p) => p.id === r.packageId);
  const stamp = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium", timeStyle: "short" });
  const date = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long" });
  const error = typeof sp.e === "string" && sp.e in t.errors ? t.errors[sp.e as keyof typeof t.errors] : null;
  const isPaid = r.status === "paid" || r.status === "activated";

  return (
    <>
      <Tabs locale={locale} dict={dict} active="payments" />
      {back}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
        <div>
          {r.enquiryReference && <p className="text-[13px] tracking-[0.08em] text-muted uppercase lining-nums">{r.enquiryReference}</p>}
          <h1 className="mt-2 text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[1.04]">{r.name}</h1>
          <p className="mt-2 text-[14px] text-muted lining-nums">
            {formatPhone(r.whatsapp)}
            {r.email && ` · ${r.email}`}
          </p>
        </div>
        <PaymentPill status={r.status} label={t.statuses[r.status]} />
      </div>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section aria-labelledby="details-title" className={`${card} sm:p-8`}>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="details-title" className="text-[26px]">{t.details}</h2>
              {sp.saved === "details" && <span role="status" className="text-[13px] text-[#4f6648]">{t.saved}</span>}
            </div>
            <div className="mt-5">
              <CustomerForm
                locale={locale}
                t={t}
                values={{ id: r.id, name: r.name, whatsapp: formatPhone(r.whatsapp), email: r.email ?? "", packageId: r.packageId ?? "", notes: r.notes ?? "" }}
                packages={packages.map((p) => ({ id: p.id, label: `${p.name[locale]} · ${formatRM(p.price)}` }))}
                packageLocked={!!r.paidAt}
              />
            </div>
            {r.enquiryId && (
              <Link href={href(locale, `/admin/enquiries/${r.enquiryId}`)} className="mt-6 inline-flex min-h-10 items-center gap-1.5 text-[14px] text-brown ink-link">
                {t.openEnquiry}
                <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </Link>
            )}
            <p className="mt-6 rounded-soft bg-cream px-4 py-3 text-[13px] leading-relaxed text-muted">{t.account}</p>
          </section>

          <section aria-labelledby="history-title" className={card}>
            <h2 id="history-title" className="text-[24px]">{t.history}</h2>
            <ol className="mt-4 space-y-3 border-t border-line pt-4">
              {[...r.history].reverse().map((h, i) => (
                <li key={`${h.at}-${i}`} className="text-[14px]">
                  <span className="text-[12px] text-muted">{stamp.format(new Date(h.at))}</span>
                  <p className="mt-0.5">
                    {h.from ? `${t.statuses[h.from]} → ${t.statuses[h.to]}` : `${t.created} · ${t.statuses[h.to]}`}
                  </p>
                  {h.note && <p className="mt-0.5 text-muted">{h.note}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section id="status" aria-labelledby="status-title" className="scroll-mt-6 space-y-5 lg:sticky lg:top-6">
          <div className={card}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="status-title" className="text-[24px]">{t.status}</h2>
              {sp.saved === "status" && <span role="status" className="text-[13px] text-[#4f6648]">{t.saved}</span>}
            </div>
            {error && <p role="alert" className="mt-3 rounded-soft bg-[#9a4b41]/[0.07] px-4 py-3 text-[14px] text-[#9a4b41]">{error}</p>}
            {isPaid && r.paidAt && (
              <div className="mt-4 rounded-soft border border-gold/40 bg-champagne-soft px-4 py-3 text-[14px]">
                <p className="flex items-center gap-2">
                  <CheckCircle2 size={16} strokeWidth={1.6} className="text-[#4f6648]" aria-hidden="true" />
                  {fill(t.paidOn, { amount: formatRM(r.amountPaid ?? 0), date: date.format(new Date(r.paidAt)) })}
                </p>
                {pkg && <p className="mt-1 text-muted">{pkg.name[locale]}</p>}
                {r.paymentNote && <p className="mt-1 text-muted">{t.receipt}: {r.paymentNote}</p>}
                {r.activatedAt && <p className="mt-1 text-[#4f6648]">{fill(t.activatedOn, { date: date.format(new Date(r.activatedAt)) })}</p>}
              </div>
            )}

            {!isPaid && (
              <div className="mt-5">
                <p className="text-[13px] font-medium text-muted">{s.progress}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {r.status !== "interested" && <Move locale={locale} id={r.id} to="interested" label={s.interested} />}
                  {r.status !== "pending_payment" && <Move locale={locale} id={r.id} to="pending_payment" label={s.pending_payment} />}
                </div>
              </div>
            )}
          </div>

          {!isPaid && (
            <form action={setPaymentStatus} className={`${card} space-y-4 border-gold/40`}>
              <input type="hidden" name="lang" value={locale} />
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="to" value="paid" />
              <h3 className="text-[22px]">{s.confirmTitle}</h3>
              <div>
                <label htmlFor="amount" className="mb-1.5 block text-[14px] font-medium">{s.amount}</label>
                <input id="amount" name="amount" inputMode="numeric" required defaultValue={pkg ? String(pkg.price) : ""} className={clsx(adminControl, "lining-nums tabular-nums")} />
              </div>
              <div>
                <label htmlFor="paymentNote" className="mb-1.5 block text-[14px] font-medium">{s.paymentNote}</label>
                <input id="paymentNote" name="paymentNote" maxLength={200} className={adminControl} />
              </div>
              <label className="flex cursor-pointer gap-3 text-[14px] leading-relaxed">
                <input type="checkbox" name="confirmed" required className="mt-1 size-4.5 shrink-0 accent-brown" />
                {s.confirm}
              </label>
              <button type="submit" className={clsx(buttonBase, buttonStyles.solid, small, "w-full")}>{s.confirmCta}</button>
            </form>
          )}

          {r.status === "paid" && (
            <div className={`${card} border-gold/40`}>
              <h3 className="text-[22px]">{s.activateTitle}</h3>
              <p className="mt-1 mb-4 text-[13px] text-muted">{s.activateLine}</p>
              <Move locale={locale} id={r.id} to="activated" label={s.activate} variant="solid" />
            </div>
          )}
          {r.status === "activated" && (
            <div className={card}>
              <Move locale={locale} id={r.id} to="paid" label={s.deactivate} />
              <p className="mt-2 text-center text-[12px] text-muted">{s.deactivateLine}</p>
            </div>
          )}

          {r.status !== "not_purchased" && (
            <form action={setPaymentStatus} className={`${card} space-y-3`}>
              <input type="hidden" name="lang" value={locale} />
              <input type="hidden" name="id" value={r.id} />
              <h3 className="text-[18px]">{s.correctTitle}</h3>
              <p className="text-[13px] leading-relaxed text-muted">{s.correctLine}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="to" className="mb-1.5 block text-[13px] font-medium">{s.moveTo}</label>
                  <select id="to" name="to" className={clsx(adminControl, selectChevron)}>
                    {(["not_purchased", "interested", "pending_payment"] as const)
                      .filter((st) => st !== r.status)
                      .map((st) => (
                        <option key={st} value={st}>{t.statuses[st]}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="note" className="mb-1.5 block text-[13px] font-medium">{s.reason}</label>
                  <input id="note" name="note" maxLength={500} className={adminControl} />
                </div>
              </div>
              <button type="submit" className={clsx(buttonBase, buttonStyles.outline, small)}>{s.apply}</button>
            </form>
          )}
        </section>
      </div>
    </>
  );
}

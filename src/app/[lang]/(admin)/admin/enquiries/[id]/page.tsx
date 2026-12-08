import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { enquiryStatuses } from "@/lib/enquiry/options";
import { formatPhone } from "@/lib/enquiry/phone";
import { whatsappLink } from "@/lib/enquiry/whatsapp";
import type { Enquiry } from "@/lib/enquiry/schema";
import { formatDate, formatMediumDate } from "@/lib/format";
import { parseISODate } from "@/lib/plan/dates";
import { intlLocale } from "@/i18n/config";
import { getPackageStore } from "@/lib/packages/store";
import { Notice, PaymentPill, StatusPill, adminControl } from "@/components/admin/ui";
import { selectChevron } from "@/components/ui/select-chevron";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { addNote, updateStatus } from "../../actions";
import { LocalFileBanner, NoStorage, Tabs, adminStore } from "../guard";

type Props = PageProps<"/[lang]/admin/enquiries/[id]">;

export default function EnquiryPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <Detail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Detail({ params, searchParams }: { params: Props["params"]; searchParams: Props["searchParams"] }) {
  const [locale, dict, { id }, sp] = await Promise.all([getLocale(), getDictionary(), params, searchParams]);
  const t = dict.admin;
  const d = t.detail;
  const o = dict.assessment.options;
  const f = dict.assessment.whatsapp.fields;
  const store = await adminStore(locale);
  const back = (
    <Link href={href(locale, "/admin/enquiries")} className="inline-flex min-h-10 items-center gap-2 text-[14px] text-muted hover:text-brown">
      <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
      {d.back}
    </Link>
  );
  if (!store) return <>{back}<div className="mt-6"><NoStorage dict={dict} /></div></>;

  let e: Enquiry | null = null;
  try {
    e = await store.get(id);
  } catch (error) {
    console.error("[admin] read failed", error instanceof Error ? error.message : error);
    return <>{back}<div className="mt-6"><Notice title={t.storage.error} tone="warn" /></div></>;
  }
  if (!e) return <>{back}<div className="mt-6"><Notice title={d.notFound} /></div></>;

  const wedding = parseISODate(e.weddingDate);
  const stamp = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium", timeStyle: "short" });
  const sections: { title: string; rows: [string, string][] }[] = [
    { title: dict.assessment.stepNames[0], rows: [[f.bride, e.brideName], [f.groom, e.groomName], [f.whatsapp, formatPhone(e.whatsapp)], [f.email, e.email ?? t.none]] },
    {
      title: dict.assessment.stepNames[1],
      rows: [
        [f.location, e.location],
        [f.date, wedding ? formatDate(wedding, locale) : t.undecided],
        [f.celebration, e.celebration === "other" ? `${o.celebration.other}: ${e.celebrationOther ?? ""}` : o.celebration[e.celebration]],
        [f.guests, String(e.guests)],
        [f.venue, e.venue ?? t.none],
      ],
    },
    { title: dict.assessment.stepNames[2], rows: [[f.services, e.services.map((s) => o.services[s]).join("\n") || t.none], [f.styles, e.styles.map((s) => o.styles[s]).join("\n") || t.none]] },
    { title: dict.assessment.stepNames[3], rows: [[f.budget, o.budget[e.budget]], [f.status, o.planningStatus[e.planningStatus]], [f.notes, e.notes ?? t.none]] },
  ];

  return (
    <>
      <Tabs locale={locale} dict={dict} active="enquiries" />
      {back}
      <div className="mt-4"><LocalFileBanner dict={dict} kind={store.kind} /></div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[13px] tracking-[0.08em] text-muted uppercase lining-nums">{e.reference}</p>
          <h1 className="mt-2 text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[1.04]">
            {e.brideName} <span className="text-muted">&amp;</span> {e.groomName}
          </h1>
          <p className="mt-2 text-[14px] text-muted">
            {wedding ? formatMediumDate(wedding, locale) : t.undecided} · {e.location} · {d.submitted} {stamp.format(new Date(e.createdAt))}
          </p>
        </div>
        <StatusPill status={e.status} label={t.statuses[e.status]} />
      </div>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-labelledby="assessment-title" className="rounded-card border border-line bg-paper p-6 sm:p-8">
          <h2 id="assessment-title" className="text-[26px]">{d.assessment}</h2>
          <div className="mt-4 divide-y divide-line">
            {sections.map((s) => (
              <div key={s.title} className="py-5">
                <h3 className="font-sans text-[12px] font-medium tracking-[0.08em] text-muted uppercase">{s.title}</h3>
                <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {s.rows.map(([k, v]) => (
                    <div key={k} className={v.length > 60 ? "sm:col-span-2" : undefined}>
                      <dt className="text-[13px] text-muted">{k}</dt>
                      <dd className="mt-0.5 text-[15px] break-words whitespace-pre-line">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
            <p className="pt-5 text-[13px] text-muted">
              {d.language}: {d.languages[e.locale]}
            </p>
          </div>
        </section>

        <div className="space-y-6 lg:sticky lg:top-6">
          <section className="rounded-card border border-line bg-paper p-6">
            <a href={whatsappLink(e.whatsapp)} target="_blank" rel="noopener noreferrer" className={`${buttonBase} ${buttonStyles.solid} w-full px-6`}>
              <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
              {d.openWhatsapp}
            </a>
            <p className="mt-2 text-center text-[12px] text-muted">{d.whatsappNote}</p>
            {e.email && (
              <a href={`mailto:${e.email}`} className={`${buttonBase} ${buttonStyles.outline} mt-4 w-full px-6`}>
                <Mail size={17} strokeWidth={1.5} aria-hidden="true" />
                <span className="truncate">{e.email}</span>
              </a>
            )}
          </section>

          <PackageLink locale={locale} dict={dict} enquiryId={e.id} />

          <section className="rounded-card border border-line bg-paper p-6">
            <form action={updateStatus}>
              <input type="hidden" name="lang" value={locale} />
              <input type="hidden" name="id" value={e.id} />
              <label htmlFor="status" className="mb-2 block text-[14px] font-medium">{d.status}</label>
              <select id="status" name="status" defaultValue={e.status} className={`${adminControl} ${selectChevron}`}>
                {enquiryStatuses.map((s) => (
                  <option key={s} value={s}>{t.statuses[s]}</option>
                ))}
              </select>
              <div className="mt-4 flex items-center gap-3">
                <button type="submit" className={`${buttonBase} ${buttonStyles.outline} min-h-11 flex-1 px-5 text-[14px]`}>{d.save}</button>
                {sp.saved === "status" && <span role="status" className="text-[13px] text-[#4f6648]">{d.saved}</span>}
              </div>
            </form>
          </section>

          <section id="notes" aria-labelledby="notes-title" className="scroll-mt-6 rounded-card border border-line bg-paper p-6">
            <h2 id="notes-title" className="text-[24px]">{d.notes}</h2>
            <p className="mt-1 text-[13px] text-muted">{d.notesLine}</p>
            <form action={addNote} className="mt-4">
              <input type="hidden" name="lang" value={locale} />
              <input type="hidden" name="id" value={e.id} />
              <label htmlFor="note" className="sr-only">{d.notes}</label>
              <textarea id="note" name="body" rows={3} required maxLength={4000} placeholder={d.notePlaceholder} className={`${adminControl} py-3`} />
              <div className="mt-3 flex items-center gap-3">
                <button type="submit" className={`${buttonBase} ${buttonStyles.solid} min-h-11 px-6 text-[14px]`}>{d.addNote}</button>
                {sp.saved === "note" && <span role="status" className="text-[13px] text-[#4f6648]">{d.saved}</span>}
              </div>
            </form>
            {e.internalNotes.length === 0 ? (
              <p className="mt-6 text-[14px] text-muted">{d.noNotes}</p>
            ) : (
              <ol className="mt-6 space-y-4 border-t border-line pt-5">
                {e.internalNotes.map((n) => (
                  <li key={n.id}>
                    <p className="text-[12px] text-muted">{stamp.format(new Date(n.createdAt))}</p>
                    <p className="mt-1 text-[15px] break-words whitespace-pre-line">{n.body}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

/** Where this couple is with a package: open their payment record, or start one from this assessment. */
async function PackageLink({ locale, dict, enquiryId }: { locale: Locale; dict: Dictionary; enquiryId: string }) {
  const t = dict.admin.pay;
  const store = getPackageStore();
  if (!store.editable) return null;
  const record = (await store.listCustomers().catch(() => [])).find((c) => c.enquiryId === enquiryId);
  return (
    <section className="rounded-card border border-gold/40 bg-[linear-gradient(135deg,var(--color-champagne-soft),var(--color-paper))] p-6">
      {record ? (
        <Link href={href(locale, `/admin/payments/${record.id}`)} className="flex items-center justify-between gap-3">
          <span>
            <span className="block text-[13px] text-muted">{t.tracked}</span>
            <span className="mt-1.5 block"><PaymentPill status={record.status} label={t.statuses[record.status]} /></span>
          </span>
          <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      ) : (
        <Link href={`${href(locale, "/admin/payments/new")}?enquiry=${encodeURIComponent(enquiryId)}`} className={`${buttonBase} ${buttonStyles.outline} w-full px-6`}>
          {t.track}
        </Link>
      )}
    </section>
  );
}

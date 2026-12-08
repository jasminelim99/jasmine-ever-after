import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { enquiryStatuses } from "@/lib/enquiry/options";
import { formatPhone } from "@/lib/enquiry/phone";
import { parseFilter } from "@/lib/enquiry/filter";
import type { Enquiry } from "@/lib/enquiry/schema";
import { formatShortDate, formatMediumDate } from "@/lib/format";
import { parseISODate } from "@/lib/plan/dates";
import { Notice, StatusPill, adminControl } from "@/components/admin/ui";
import { selectChevron } from "@/components/ui/select-chevron";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { LocalFileBanner, LogoutButton, NoStorage, Tabs, adminStore } from "./guard";

type Props = PageProps<"/[lang]/admin/enquiries">;

export default function EnquiriesPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <Enquiries searchParams={searchParams} />
    </Suspense>
  );
}

async function Enquiries({ searchParams }: { searchParams: Props["searchParams"] }) {
  const [locale, dict, sp] = await Promise.all([getLocale(), getDictionary(), searchParams]);
  const t = dict.admin;
  const store = await adminStore(locale);
  const filter = parseFilter(sp);
  const filtered = !!(filter.q || filter.status || filter.from || filter.to);

  let list: Enquiry[] = [];
  let failed = false;
  if (store) {
    try {
      list = await store.list(filter);
    } catch (error) {
      console.error("[admin] list failed", error instanceof Error ? error.message : error);
      failed = true;
    }
  }
  const date = (iso: string | null) => {
    const d = parseISODate(iso);
    return d ? formatMediumDate(d, locale) : t.undecided;
  };
  const submitted = (iso: string) => {
    const d = new Date(iso);
    return `${formatShortDate(d, locale)} ${d.getFullYear()}`;
  };
  const budget = dict.assessment.options.budget;

  return (
    <>
      <Tabs locale={locale} dict={dict} active="enquiries" />
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[clamp(2.4rem,4.6vw,3.6rem)] leading-[1.02]">{t.title}</h1>
          <p className="mt-2 text-[15px] text-muted">{t.line}</p>
        </div>
        <LogoutButton locale={locale} label={t.logout} />
      </div>

      <div className="mt-10">
        {!store ? (
          <NoStorage dict={dict} />
        ) : (
          <>
            <LocalFileBanner dict={dict} kind={store.kind} />
            <form method="get" className="grid gap-3 rounded-card border border-line bg-paper p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
              <label className="relative sm:col-span-2 lg:col-span-1">
                <span className="sr-only">{t.searchLabel}</span>
                <Search size={16} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
                <input name="q" type="search" defaultValue={filter.q} placeholder={t.search} className={`${adminControl} pl-10`} />
              </label>
              <label>
                <span className="sr-only">{t.status}</span>
                <select name="status" defaultValue={filter.status ?? ""} className={`${adminControl} ${selectChevron}`}>
                  <option value="">{t.statusAll}</option>
                  {enquiryStatuses.map((s) => (
                    <option key={s} value={s}>
                      {t.statuses[s]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[12px] text-muted">
                {t.from}
                <input name="from" type="date" defaultValue={filter.from ?? ""} className={adminControl} />
              </label>
              <label className="flex flex-col gap-1 text-[12px] text-muted">
                {t.to}
                <input name="to" type="date" defaultValue={filter.to ?? ""} className={adminControl} />
              </label>
              <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
                <button type="submit" className={`${buttonBase} ${buttonStyles.solid} min-h-11 flex-1 px-6 text-[14px]`}>
                  {t.apply}
                </button>
                {filtered && (
                  <Link href={href(locale, "/admin/enquiries")} className={`${buttonBase} ${buttonStyles.outline} min-h-11 px-5 text-[14px]`}>
                    {t.clear}
                  </Link>
                )}
              </div>
            </form>

            {failed ? (
              <div className="mt-8">
                <Notice title={t.storage.error} tone="warn" />
              </div>
            ) : (
              <>
                <p className="mt-8 mb-4 text-[14px] text-muted" aria-live="polite">
                  {list.length === 1 ? t.countOne : t.count.replace("{n}", String(list.length))}
                </p>
                {list.length === 0 ? (
                  <div className="rounded-card border border-dashed border-taupe/80 px-6 py-16 text-center font-serif text-[22px] text-muted">
                    {filtered ? t.emptyFiltered : t.empty}
                  </div>
                ) : (
                  <>
                    {/* Desktop and iPad landscape: a table */}
                    <div className="hidden overflow-hidden rounded-card border border-line bg-paper lg:block">
                      <table className="w-full text-left text-[14px]">
                        <thead className="border-b border-line bg-cream text-[12px] tracking-[0.04em] text-muted uppercase">
                          <tr>
                            {[t.columns.bride, t.columns.groom, t.columns.whatsapp, t.columns.date, t.columns.location, t.columns.budget, t.columns.guests, t.columns.submitted, t.columns.status].map((c) => (
                              <th key={c} scope="col" className="px-4 py-3.5 font-medium first:pl-6">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {list.map((e) => (
                            <tr key={e.id} className="group relative transition-colors hover:bg-cream">
                              <td className="px-4 py-4 pl-6 font-medium">
                                <Link href={href(locale, `/admin/enquiries/${e.id}`)} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brown/50">
                                  {e.brideName}
                                </Link>
                              </td>
                              <td className="px-4 py-4">{e.groomName}</td>
                              <td className="px-4 py-4 whitespace-nowrap lining-nums tabular-nums">{formatPhone(e.whatsapp)}</td>
                              <td className="px-4 py-4 whitespace-nowrap">{date(e.weddingDate)}</td>
                              <td className="max-w-[12rem] truncate px-4 py-4">{e.location}</td>
                              <td className="px-4 py-4 whitespace-nowrap">{budget[e.budget]}</td>
                              <td className="px-4 py-4 lining-nums tabular-nums">{e.guests}</td>
                              <td className="px-4 py-4 whitespace-nowrap text-muted">{submitted(e.createdAt)}</td>
                              <td className="px-4 py-4">
                                <StatusPill status={e.status} label={t.statuses[e.status]} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Phones and iPad portrait: cards */}
                    <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
                      {list.map((e) => (
                        <li key={e.id}>
                          <Link href={href(locale, `/admin/enquiries/${e.id}`)} className="block rounded-card border border-line bg-paper p-5 transition-colors hover:border-taupe">
                            <div className="flex items-start justify-between gap-3">
                              <p className="font-serif text-[22px] leading-tight">
                                {e.brideName} <span className="text-muted">&amp;</span> {e.groomName}
                              </p>
                              <StatusPill status={e.status} label={t.statuses[e.status]} />
                            </div>
                            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[14px]">
                              {[
                                [t.columns.date, date(e.weddingDate)],
                                [t.columns.location, e.location],
                                [t.columns.budget, budget[e.budget]],
                                [t.columns.guests, String(e.guests)],
                                [t.columns.whatsapp, formatPhone(e.whatsapp)],
                                [t.columns.submitted, submitted(e.createdAt)],
                              ].map(([k, v]) => (
                                <div key={k}>
                                  <dt className="text-[12px] text-muted">{k}</dt>
                                  <dd className="truncate">{v}</dd>
                                </div>
                              ))}
                            </dl>
                            <span className="mt-4 flex items-center justify-end gap-1 text-[13px] text-muted">
                              {e.reference}
                              <ChevronRight size={15} strokeWidth={1.5} aria-hidden="true" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}

import { Suspense } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Plus, Search } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { isAdmin } from "@/lib/admin/session";
import { getKnowledgeStore } from "@/lib/assistant/kb/store";
import { respond } from "@/lib/assistant/kb/respond";
import type { Entry } from "@/lib/assistant/kb/types";
import { Notice, adminControl } from "@/components/admin/ui";
import { selectChevron } from "@/components/ui/select-chevron";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { redirect } from "next/navigation";
import { LogoutButton, Tabs } from "../enquiries/guard";
import { toggle } from "./actions";

type Props = PageProps<"/[lang]/admin/knowledge">;

export default function KnowledgePage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <Knowledge searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => ((Array.isArray(v) ? v[0] : v) ?? "").slice(0, 200);

async function Knowledge({ searchParams }: { searchParams: Props["searchParams"] }) {
  const [locale, dict, sp] = await Promise.all([getLocale(), getDictionary(), searchParams]);
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const k = dict.admin.kb;
  const store = getKnowledgeStore();
  let kb;
  try {
    kb = await store.load();
  } catch (error) {
    console.error("[knowledge] load failed", error instanceof Error ? error.message : error);
    return (
      <>
        <Tabs locale={locale} dict={dict} active="knowledge" />
        <Notice title={dict.admin.storage.error} tone="warn" />
      </>
    );
  }

  const q = one(sp.q).trim().toLowerCase();
  const cat = one(sp.category);
  const ask = one(sp.ask).trim();
  const saved = one(sp.saved);
  const base = href(locale, "/admin/knowledge");
  const categories = [...kb.categories].sort((a, b) => a.sort - b.sort);
  const matches = (e: Entry) =>
    !q || [...Object.values(e.question), ...Object.values(e.answer), ...e.keywords, e.id].some((v) => v.toLowerCase().includes(q));
  const shown = categories
    .filter((c) => !cat || c.id === cat)
    .map((c) => ({ c, entries: kb.entries.filter((e) => e.categoryId === c.id && matches(e)).sort((a, b) => a.sort - b.sort) }))
    .filter((g) => !q || g.entries.length > 0);
  const total = shown.reduce((n, g) => n + g.entries.length, 0);
  const test = ask ? respond(kb, ask, locale) : null;
  const tested = test?.entryId ? kb.entries.find((e) => e.id === test.entryId) : null;

  const ToggleForm = ({ id, kind, on }: { id: string; kind: "entry" | "category"; on: boolean }) =>
    store.editable ? (
      <form action={toggle}>
        <input type="hidden" name="lang" value={locale} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="kind" value={kind} />
        <button type="submit" className="inline-flex min-h-9 items-center rounded-full border border-line px-3.5 text-[13px] text-muted transition-colors hover:border-taupe hover:text-brown">
          {on ? k.turnOff : k.turnOn}
        </button>
      </form>
    ) : null;

  return (
    <>
      <Tabs locale={locale} dict={dict} active="knowledge" />
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[clamp(2.4rem,4.6vw,3.6rem)] leading-[1.02]">{k.title}</h1>
          <p className="mt-2 max-w-2xl text-[15px] text-muted">{k.line}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {store.editable && (
            <>
              <Link href={href(locale, "/admin/knowledge/category/new")} className={`${buttonBase} ${buttonStyles.outline} min-h-10 px-5 text-[14px]`}>
                <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
                {k.newCategory}
              </Link>
              <Link href={href(locale, "/admin/knowledge/entry/new")} className={`${buttonBase} ${buttonStyles.solid} min-h-10 px-5 text-[14px]`}>
                <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
                {k.newEntry}
              </Link>
            </>
          )}
          <LogoutButton locale={locale} label={dict.admin.logout} />
        </div>
      </div>

      <div className="mt-8 space-y-6">
        {!store.editable && (
          <Notice title={k.readOnly}>
            <p>{k.readOnlyLine}</p>
          </Notice>
        )}
        {store.kind === "local-file" && <p className="rounded-soft border border-dashed border-taupe bg-paper px-4 py-3 text-[13px] text-muted">{dict.admin.storage.localFile}</p>}

        {/* Try the assistant exactly as a customer would. */}
        <section className="rounded-card border border-line bg-paper p-5 sm:p-6">
          <h2 className="text-[24px]">{k.test.title}</h2>
          <p className="mt-1 text-[14px] text-muted">{k.test.line}</p>
          <form method="get" className="mt-4 flex flex-col gap-2 sm:flex-row">
            {cat && <input type="hidden" name="category" value={cat} />}
            {q && <input type="hidden" name="q" value={one(sp.q)} />}
            <label className="flex-1">
              <span className="sr-only">{k.test.title}</span>
              <input name="ask" defaultValue={ask} placeholder={k.test.placeholder} className={adminControl} />
            </label>
            <button type="submit" className={`${buttonBase} ${buttonStyles.solid} min-h-11 px-6 text-[14px]`}>{k.test.ask}</button>
          </form>
          {test && (
            <div className="mt-4 rounded-soft bg-cream p-4 text-[15px]" aria-live="polite">
              <p className="whitespace-pre-line">{test.text}</p>
              <p className="mt-2 text-[13px] text-muted">
                {tested ? (
                  <>
                    {k.test.matched}{" "}
                    <a href={`#${tested.id}`} className="ink-link">
                      {tested.id} · {tested.question[locale]}
                    </a>
                  </>
                ) : test.kind === "fallback" ? (
                  k.test.fallback
                ) : (
                  k.test.small
                )}
              </p>
            </div>
          )}
        </section>

        <form method="get" className="grid gap-2 rounded-card border border-line bg-paper p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
          <label className="relative">
            <span className="sr-only">{k.searchLabel}</span>
            <Search size={16} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input name="q" type="search" defaultValue={one(sp.q)} placeholder={k.search} className={`${adminControl} pl-10`} />
          </label>
          <label>
            <span className="sr-only">{k.allCategories}</span>
            <select name="category" defaultValue={cat} className={`${adminControl} ${selectChevron}`}>
              <option value="">{k.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name[locale]}</option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="submit" className={`${buttonBase} ${buttonStyles.solid} min-h-11 flex-1 px-6 text-[14px]`}>{k.filter}</button>
            {(q || cat) && <Link href={base} className={`${buttonBase} ${buttonStyles.outline} min-h-11 px-5 text-[14px]`}>{k.clear}</Link>}
          </div>
        </form>

        <p className="text-[14px] text-muted" aria-live="polite">{total === 1 ? k.countOne : k.count.replace("{n}", String(total))}</p>
        {shown.length === 0 && <p className="rounded-card border border-dashed border-taupe/80 px-6 py-14 text-center font-serif text-[22px] text-muted">{k.empty}</p>}

        {shown.map(({ c, entries }) => (
          <section key={c.id} aria-labelledby={`cat-${c.id}`} className={clsx("rounded-card border border-line bg-paper", !c.enabled && "opacity-70")}>
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 id={`cat-${c.id}`} className="text-[24px] leading-tight">{c.name[locale]}</h2>
                <p className="text-[13px] text-muted">{locale === "en" ? c.name.zh : c.name.en}{c.name.ms && ` · ${c.name.ms}`}</p>
              </div>
              <div className="flex items-center gap-2">
                {!c.enabled && <span className="rounded-full bg-beige px-3 py-1 text-[12px] text-muted">{k.categoryOff}</span>}
                <ToggleForm id={c.id} kind="category" on={c.enabled} />
                {store.editable && (
                  <Link href={href(locale, `/admin/knowledge/category/${c.id}`)} className="inline-flex min-h-9 items-center rounded-full px-3 text-[13px] text-brown hover:bg-beige">{k.editCategory}</Link>
                )}
              </div>
            </header>
            {entries.length === 0 ? (
              <p className="px-6 py-6 text-[14px] text-muted">{k.noEntries}</p>
            ) : (
              <ol className="divide-y divide-line">
                {entries.map((e) => (
                  <li key={e.id} id={e.id} className={clsx("scroll-mt-6 px-5 py-5 sm:px-6", saved === e.id && "bg-[#e7ede3]/50", !e.enabled && "text-muted")}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                          <span className="font-medium tracking-[0.06em] lining-nums">{e.id.length > 8 ? e.id.slice(0, 8) : e.id}</span>
                          <span className={clsx("rounded-full px-2.5 py-0.5", e.enabled ? "bg-[#e7ede3] text-[#4f6648]" : "bg-beige text-muted")}>{e.enabled ? k.on : k.off}</span>
                          {e.showEnquiry && <span className="rounded-full border border-line px-2.5 py-0.5">{k.enquiryBadge}</span>}
                          {saved === e.id && <span role="status" className="text-[#4f6648]">{k.form.saved}</span>}
                        </p>
                        <p className="mt-1.5 font-medium">{e.question[locale]}</p>
                        <p className="mt-1 text-[14px] leading-relaxed text-muted">{e.answer[locale]}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <ToggleForm id={e.id} kind="entry" on={e.enabled} />
                        {store.editable && (
                          <Link href={href(locale, `/admin/knowledge/entry/${e.id}`)} className="inline-flex min-h-9 items-center rounded-full px-3 text-[13px] text-brown hover:bg-beige">{k.edit}</Link>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>
    </>
  );
}

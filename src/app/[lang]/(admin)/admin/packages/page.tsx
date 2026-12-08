import { Suspense } from "react";
import { redirect } from "next/navigation";
import clsx from "clsx";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { isAdmin } from "@/lib/admin/session";
import { getPackageStore } from "@/lib/packages/store";
import { formatRM, type Package } from "@/lib/packages/types";
import { Notice, adminControl } from "@/components/admin/ui";
import { buttonBase, buttonStyles } from "@/components/ui/button-link";
import { LogoutButton, Tabs } from "../enquiries/guard";
import { savePackage } from "./actions";

type Props = PageProps<"/[lang]/admin/packages">;

export default function PackagesPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-card bg-paper/60" />}>
      <Packages searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => ((Array.isArray(v) ? v[0] : v) ?? "").slice(0, 100);

async function Packages({ searchParams }: { searchParams: Props["searchParams"] }) {
  const [locale, dict, sp] = await Promise.all([getLocale(), getDictionary(), searchParams]);
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
  const t = dict.admin.pkg;
  const store = getPackageStore();
  let packages: Package[];
  try {
    packages = await store.listPackages();
  } catch (error) {
    console.error("[packages] load failed", error instanceof Error ? error.message : error);
    return (
      <>
        <Tabs locale={locale} dict={dict} active="packages" />
        <Notice title={dict.admin.storage.error} tone="warn" />
      </>
    );
  }
  const saved = one(sp.saved);
  const errorFor = one(sp.id);
  const errors = one(sp.e).split(",").filter(Boolean);

  return (
    <>
      <Tabs locale={locale} dict={dict} active="packages" />
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[1.04]">{t.title}</h1>
          <p className="mt-2 max-w-2xl text-[15px] text-muted">{t.line}</p>
        </div>
        <LogoutButton locale={locale} label={dict.admin.logout} />
      </div>
      {!store.editable && (
        <p className="mt-6 rounded-soft border border-dashed border-taupe bg-paper px-4 py-3 text-[14px] text-muted">{t.readOnly}</p>
      )}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {packages.map((p) => {
          const errs = errorFor === p.id ? errors : [];
          const field = (name: string) => `${p.id}-${name}`;
          return (
            <form key={p.id} id={p.id} action={savePackage} className="scroll-mt-6 rounded-card border border-line bg-paper p-6 shadow-paper sm:p-8">
              <input type="hidden" name="lang" value={locale} />
              <input type="hidden" name="id" value={p.id} />
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-serif text-[40px] leading-none lining-nums">{formatRM(p.price)}</p>
                {!p.enabled && <span className="rounded-full border border-line px-3 py-1 text-[12px] text-muted">{t.hidden}</span>}
              </div>
              <fieldset disabled={!store.editable} className="mt-6 space-y-4">
                <div>
                  <label htmlFor={field("price")} className="mb-1.5 block text-[14px] font-medium">{t.price}</label>
                  <input id={field("price")} name="price" inputMode="numeric" defaultValue={String(p.price)} required aria-invalid={errs.includes("price") || undefined} className={clsx(adminControl, "lining-nums tabular-nums")} />
                  {errs.includes("price") && <p role="alert" className="mt-1.5 text-[13px] text-[#9a4b41]">{t.errors.price}</p>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={field("nameEn")} className="mb-1.5 block text-[14px] font-medium">{t.nameEn}</label>
                    <input id={field("nameEn")} name="nameEn" defaultValue={p.name.en} maxLength={40} required aria-invalid={errs.includes("nameEn") || undefined} className={adminControl} />
                  </div>
                  <div>
                    <label htmlFor={field("nameZh")} className="mb-1.5 block text-[14px] font-medium">{t.nameZh}</label>
                    <input id={field("nameZh")} name="nameZh" defaultValue={p.name.zh} maxLength={40} required aria-invalid={errs.includes("nameZh") || undefined} className={adminControl} />
                  </div>
                </div>
                {(errs.includes("nameEn") || errs.includes("nameZh")) && <p role="alert" className="text-[13px] text-[#9a4b41]">{t.errors.name}</p>}
                <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[14px]">
                  <input type="checkbox" name="enabled" defaultChecked={p.enabled} className="size-4.5 accent-brown" />
                  {t.enabled}
                </label>
              </fieldset>
              {store.editable && (
                <div className="mt-5 flex items-center gap-3 border-t border-line pt-5">
                  <button type="submit" className={`${buttonBase} ${buttonStyles.solid} min-h-11 px-7 text-[14px]`}>{t.save}</button>
                  {saved === p.id && <span role="status" className="text-[13px] text-[#4f6648]">{t.saved}</span>}
                  {errs.includes("failed") && <span role="alert" className="text-[13px] text-[#9a4b41]">{t.failed}</span>}
                </div>
              )}
            </form>
          );
        })}
      </div>
    </>
  );
}

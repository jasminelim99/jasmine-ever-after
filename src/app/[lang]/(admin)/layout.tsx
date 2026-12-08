import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { href } from "@/i18n/paths";
import { Logo } from "@/components/logo";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.admin.meta, robots: { index: false, follow: false } };
}

/** The team's own area: separate from the public site and from each couple's planner. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <div className="min-h-svh bg-cream">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo home={href(locale, "/admin/enquiries")} label={dict.brand} />
            <span className="rounded-full border border-line bg-cream px-3 py-1 text-[12px] font-medium tracking-[0.08em] text-muted uppercase">
              {dict.admin.badge}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[14px]">
            <Link href={href(locale === "en" ? "zh" : "en", "/admin/enquiries")} className="inline-flex min-h-10 items-center rounded-full px-3 text-muted hover:bg-beige hover:text-brown">
              {locale === "en" ? "中文" : "EN"}
            </Link>
            <Link href={href(locale)} className="hidden min-h-10 items-center rounded-full px-3 text-muted hover:bg-beige hover:text-brown sm:inline-flex">
              {dict.admin.site}
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:py-14">{children}</main>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { localeCookie, localeLabel, locales, switchLocalePath, type Locale } from "@/i18n/config";

/** Remembers the choice so the next visit to "/" opens in the same language. */
function rememberLocale(to: Locale) {
  document.cookie = `${localeCookie}=${to}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({ locale, label, className }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  return (
    <nav aria-label={label} className={clsx("flex shrink-0 items-center whitespace-nowrap text-[14px]", className)}>
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span aria-hidden="true" className="px-1.5 text-taupe">|</span>}
          <Link
            href={switchLocalePath(pathname, l)}
            hrefLang={l === "zh" ? "zh-Hans" : "en"}
            lang={l === "zh" ? "zh-Hans" : "en"}
            onClick={() => rememberLocale(l)}
            aria-current={l === locale ? "true" : undefined}
            className={clsx(
              "inline-flex min-h-11 items-center px-1 transition-colors",
              l === locale ? "font-semibold text-charcoal" : "text-brown hover:text-charcoal",
            )}
          >
            {localeLabel[l]}
          </Link>
        </span>
      ))}
    </nav>
  );
}

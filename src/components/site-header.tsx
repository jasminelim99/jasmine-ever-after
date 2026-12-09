"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent as ReactMouseEvent } from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ChevronDown, Menu, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { Logo } from "./logo";
import { LanguageSwitcher } from "./language-switcher";
import { FeatureIcon } from "./feature-icon";

const subscribeScroll = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};

type Labels = {
  brand: string;
  home: string;
  features: string;
  vendors: string;
  inspiration: string;
  pricing: string;
  login: string;
  getStarted: string;
  menu: string;
  close: string;
  language: string;
  allFeatures: string;
};

export function SiteHeader({
  locale,
  labels,
  features,
  assessment,
}: {
  locale: Locale;
  labels: Labels;
  features: { id: string; title: string; line: string }[];
  assessment: { title: string; line: string };
}) {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close menus after navigating to another page.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setDrop(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrop(false);
        setOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDrop(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const closeOnLink = (e: ReactMouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) {
      setOpen(false);
      setDrop(false);
    }
  };
  const isHome = pathname === `/${locale}`;
  // Over the homepage photograph the bar is clear; it settles into ivory once you scroll.
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 24, () => false);
  const clear = isHome && !scrolled && !open && !drop;
  const links = [
    { label: labels.vendors, to: href(locale, "/features#vendor-directory") },
    { label: labels.inspiration, to: href(locale, "/#inspiration") },
    { label: labels.pricing, to: href(locale, "/#pricing") },
  ];
  const navLinkBase = "relative min-h-11 whitespace-nowrap items-center text-[15px] text-brown/85 transition-colors hover:text-brown";
  const navLink = `${navLinkBase} inline-flex`;

  return (
    <header
      className={clsx(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-500",
        clear
          ? "border-transparent bg-transparent"
          : open
            ? // No backdrop-filter while the mobile menu is open: it would trap the fixed menu inside the bar.
              "border-line/70 bg-ivory"
            : "border-line/70 bg-ivory/90 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center gap-6 px-5 sm:px-8">
        <Logo home={href(locale)} label={labels.brand} />

        <nav
          className={clsx(
            "ml-2 hidden items-center gap-6 rounded-full transition-[background-color,padding] duration-500 lg:flex xl:ml-6 xl:gap-8",
            // Over the hero the last links can reach the photograph: the same soft backing as the right-hand group.
            clear && "bg-paper/85 px-5 backdrop-blur-md",
          )}
          aria-label={labels.brand}
          onClick={closeOnLink}
        >
          <Link
            href={href(locale)}
            aria-current={isHome ? "page" : undefined}
            className={clsx(navLink, isHome && "after:absolute after:inset-x-0 after:bottom-2 after:h-px after:bg-brown")}
          >
            {labels.home}
          </Link>
          <div className="relative" ref={dropRef}>
            <button
              type="button"
              className={clsx(navLink, "gap-1")}
              aria-expanded={drop}
              aria-controls="features-menu"
              onClick={() => setDrop((d) => !d)}
            >
              {labels.features}
              <ChevronDown size={15} strokeWidth={1.6} className={clsx("transition-transform", drop && "rotate-180")} />
            </button>
            <div
              id="features-menu"
              hidden={!drop}
              className="absolute top-full left-1/2 mt-3 w-[600px] -translate-x-1/2 rounded-card border border-line bg-paper p-3 shadow-float"
            >
              <Link
                href={href(locale, "/assessment")}
                className="mb-1 flex items-center gap-3 rounded-xl border border-gold/30 bg-gradient-to-r from-[#f3ebe0] to-[#faf6f0] p-3 transition-colors hover:border-gold/60"
              >
                <FeatureIcon id="assessment" className="shrink-0 text-gold" size={22} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{assessment.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted">{assessment.line}</span>
                </span>
                <ChevronDown size={16} strokeWidth={1.6} className="-rotate-90 shrink-0 text-gold" aria-hidden="true" />
              </Link>
              <ul className="grid grid-cols-2 gap-1">
                {features.map((f) => (
                  <li key={f.id}>
                    <Link
                      href={href(locale, `/features#${f.id}`)}
                      className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-beige"
                    >
                      <FeatureIcon id={f.id} className="mt-0.5 shrink-0 text-muted" size={22} />
                      <span>
                        <span className="block text-[15px] font-medium">{f.title}</span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-muted">{f.line}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={href(locale, "/features")}
                className="mt-1 flex min-h-11 items-center justify-center rounded-xl text-[14px] text-muted hover:bg-beige hover:text-brown"
              >
                {labels.allFeatures}
              </Link>
            </div>
          </div>
          {links.map((l) => (
            <Link key={l.to} href={l.to} className={navLink}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-4 sm:gap-5">
          {/* Over the hero photograph these sit on a soft paper backing so they stay legible */}
          <div
            className={clsx(
              "flex items-center gap-4 rounded-full transition-[background-color,padding] duration-500 sm:gap-5",
              clear && "lg:bg-paper/85 lg:py-1 lg:pr-4 lg:pl-5 lg:backdrop-blur-md",
            )}
          >
            <LanguageSwitcher locale={locale} label={labels.language} />
            <Link href={href(locale, "/login")} className={clsx(navLinkBase, "hidden sm:inline-flex")}>
              {labels.login}
            </Link>
          </div>
          <Link
            href={href(locale, "/assessment")}
            className="hidden min-h-11 items-center rounded-full bg-brown px-6 text-[14px] font-medium text-ivory transition-colors duration-500 hover:bg-[#3e332c] sm:inline-flex"
          >
            {labels.getStarted}
          </Link>
          <button
            type="button"
            className={clsx("-mr-2 inline-flex size-11 items-center justify-center rounded-full transition-colors lg:hidden")}
            aria-label={open ? labels.close : labels.menu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X strokeWidth={1.5} /> : <Menu strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 top-[76px] bottom-0 overflow-y-auto bg-ivory px-5 pt-4 pb-10 sm:px-8 lg:hidden"
      >
        <nav className="flex flex-col" aria-label={labels.brand} onClick={closeOnLink}>
          <Link href={href(locale)} className="border-b border-line py-4 font-serif text-[28px]">
            {labels.home}
          </Link>
          <p className="pt-5 pb-2 text-[13px] text-muted">{labels.features}</p>
          <Link
            href={href(locale, "/assessment")}
            className="mb-1 flex min-h-12 items-center gap-3 rounded-xl border border-gold/30 bg-[#f3ebe0] px-3 py-2 text-[16px]"
          >
            <FeatureIcon id="assessment" size={20} className="shrink-0 text-gold" />
            <span>
              <span className="block">{assessment.title}</span>
              <span className="block text-[13px] text-muted">{assessment.line}</span>
            </span>
          </Link>
          <ul className="grid grid-cols-2 gap-x-4 border-b border-line pb-4">
            {features.map((f) => (
              <li key={f.id}>
                <Link href={href(locale, `/features#${f.id}`)} className="flex min-h-12 items-center gap-3 text-[16px]">
                  <FeatureIcon id={f.id} size={20} className="shrink-0 text-muted" />
                  {f.title}
                </Link>
              </li>
            ))}
          </ul>
          {links.map((l) => (
            <Link key={l.to} href={l.to} className="border-b border-line py-4 font-serif text-[28px]">
              {l.label}
            </Link>
          ))}
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Link href={href(locale, "/login")} className="flex min-h-12 items-center justify-center rounded-full border border-brown/50">
              {labels.login}
            </Link>
            <Link href={href(locale, "/assessment")} className="flex min-h-12 items-center justify-center rounded-full bg-brown text-ivory">
              {labels.getStarted}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/paths";
import { business } from "@/lib/business";
import { Logo } from "./logo";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const cols = [
    { title: f.company, links: [[f.about, "/about"], [f.assessment, "/assessment"], [f.contact, "/contact"]] },
    { title: f.product, links: [[dict.nav.features, "/features"], [dict.nav.pricing, "/#pricing"], [f.faq, "/faq"]] },
    { title: f.legal, links: [[f.privacy, "/privacy"], [f.terms, "/terms"]] },
  ];
  return (
    <footer className="bg-beige">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 pt-20 pb-16 sm:px-8 md:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))]">
        <div>
          <Logo home={href(locale)} label={dict.brand} />
          <p className="mt-6 max-w-[16rem] font-serif text-[28px] leading-tight text-muted italic">{f.tagline}</p>
          <div className="mt-8">
            <h2 className="font-sans text-[13px] font-medium tracking-normal text-muted">{f.reach}</h2>
            <ul className="mt-3 space-y-1 text-[15px]">
              <li>
                <a href={`https://wa.me/${business.whatsapp}`} target="_blank" rel="noopener noreferrer" className="ink-link inline-flex min-h-10 items-center lining-nums">
                  WhatsApp {business.phone}
                </a>
              </li>
              <li>
                <a href={business.mailHref} className="ink-link inline-flex min-h-10 items-center break-all">
                  {business.email}
                </a>
              </li>
              <li className="pt-1 leading-relaxed text-muted">
                <address className="not-italic">{business.address[locale]}</address>
              </li>
            </ul>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-sans text-[13px] font-medium tracking-normal text-muted">{c.title}</h2>
            <ul className="mt-4 space-y-1">
              {c.links.map(([label, path]) => (
                <li key={path}>
                  <Link href={href(locale, path)} className="ink-link inline-flex min-h-10 items-center text-[15px]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-3 border-t border-line px-5 py-6 text-[13px] text-muted sm:px-8">
        <span>{f.rights}</span>
        <span>{f.photos}</span>
      </div>
    </footer>
  );
}

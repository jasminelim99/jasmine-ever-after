"use client";

import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import type { SiteImage } from "@/lib/images";
import { FeatureIcon } from "@/components/feature-icon";
import { Photo } from "@/components/ui/photo";

type Item = { id: string; title: string; line: string; to: string; image: SiteImage };

export function FeatureIndexList({ title, line, items }: { title: string; line: string; items: Item[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <h2 className="reveal text-h2">{title}</h2>
          <p className="reveal mt-5 max-w-sm text-[17px] text-muted">{line}</p>
          {/* Desktop: one large frame whose photograph follows the line you're on */}
          <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-card bg-beige lg:block">
            {items.map((it, i) => (
              <div
                key={it.id}
                aria-hidden="true"
                className={clsx(
                  "absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-[var(--ease-lux)]",
                  i === active ? "opacity-100" : "scale-[1.04] opacity-0",
                )}
              >
                <Photo image={it.image} alt="" sizes="40vw" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <ul className="lg:col-span-7 lg:pt-2">
        {items.map((it, i) => (
          <li key={it.id} className="border-b border-line first:border-t">
            <Link
              href={it.to}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group flex items-center gap-5 py-6 sm:gap-7 sm:py-8"
            >
              <span className="relative size-[72px] shrink-0 overflow-hidden rounded-soft bg-beige sm:size-20 lg:hidden">
                <Photo image={it.image} alt="" sizes="80px" />
              </span>
              <FeatureIcon
                id={it.id}
                size={26}
                className={clsx(
                  "hidden shrink-0 transition-colors duration-500 lg:block",
                  i === active ? "text-brown" : "text-taupe",
                )}
              />
              <span className="min-w-0 flex-1">
                <span
                  className={clsx(
                    "block font-serif text-[26px] leading-tight transition-colors duration-500 sm:text-[34px]",
                    i === active ? "lg:text-brown" : "lg:text-brown/55",
                  )}
                >
                  {it.title}
                </span>
                <span className="mt-1.5 block text-[15px] leading-snug text-muted">{it.line}</span>
              </span>
              <ArrowUpRight
                size={22}
                strokeWidth={1.25}
                aria-hidden="true"
                className="shrink-0 text-brown/40 transition-[transform,color] duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brown"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

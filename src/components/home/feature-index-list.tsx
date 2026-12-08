"use client";

import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import { FeatureIcon } from "@/components/feature-icon";

type Item = { id: string; title: string; line: string; to: string };

const two = (n: number) => String(n).padStart(2, "0");

export function FeatureIndexList({ eyebrow, title, line, items }: { eyebrow: string; title: string; line: string; items: Item[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <p className="reveal eyebrow">{eyebrow}</p>
          <h2 className="reveal mt-5 text-h2">{title}</h2>
          <p className="reveal mt-5 max-w-sm text-[17px] text-muted">{line}</p>
          {/* Desktop: a quiet champagne page whose numeral and icon follow the line you're on */}
          <div aria-hidden="true" className="relative mt-12 hidden aspect-[5/4] overflow-hidden rounded-card bg-champagne/60 lg:block">
            {items.map((it, i) => (
              <div
                key={it.id}
                className={clsx(
                  "absolute inset-0 flex flex-col justify-between p-10 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-lux)]",
                  i === active ? "opacity-100" : "translate-y-3 opacity-0",
                )}
              >
                <FeatureIcon id={it.id} size={34} className="text-brown/70" />
                <div>
                  <span className="block font-serif text-[clamp(8rem,13vw,12rem)] leading-[0.8] font-light text-brown/85 lining-nums">{two(i + 1)}</span>
                  <span className="mt-6 block font-serif text-[26px] italic text-muted">{it.title}</span>
                </div>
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
              className="group flex items-center gap-5 py-6 sm:gap-8 sm:py-8"
            >
              <span
                className={clsx(
                  "w-12 shrink-0 font-serif text-[30px] leading-none font-light lining-nums transition-colors duration-500 sm:w-16 sm:text-[40px]",
                  i === active ? "text-brown" : "text-taupe",
                )}
              >
                {two(i + 1)}
              </span>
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

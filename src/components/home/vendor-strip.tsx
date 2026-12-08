"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SiteImage } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

export function VendorStrip({
  title,
  line,
  prev,
  next,
  link,
  items,
}: {
  title: string;
  line: string;
  prev: string;
  next: string;
  link: string;
  items: { key: string; label: string; image: SiteImage }[];
}) {
  const track = useRef<HTMLUListElement>(null);
  const move = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };
  const btn =
    "inline-flex size-12 items-center justify-center rounded-full border border-ivory/30 transition-colors hover:border-ivory hover:bg-ivory hover:text-charcoal";

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className="reveal flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="text-h2">{title}</h2>
          <p className="mt-3 text-[17px] text-champagne">{line}</p>
        </div>
        <div className="flex gap-3">
          <button type="button" className={btn} aria-label={prev} onClick={() => move(-1)}>
            <ChevronLeft strokeWidth={1.4} />
          </button>
          <button type="button" className={btn} aria-label={next} onClick={() => move(1)}>
            <ChevronRight strokeWidth={1.4} />
          </button>
        </div>
      </div>
      <ul
        ref={track}
        className="no-scrollbar mt-12 -mr-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pr-5 sm:-mr-8 sm:pr-8"
      >
        {items.map((it) => (
          <li key={it.key} className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[30%] lg:w-[23%]">
            <Link href={link} className="zoom group block">
              <div className="relative aspect-[3/4] overflow-hidden rounded-card">
                <Photo image={it.image} alt="" sizes="(min-width: 1024px) 23vw, (min-width: 640px) 42vw, 68vw" />
              </div>
              <p className="mt-4 font-serif text-[24px] transition-colors group-hover:text-champagne">{it.label}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

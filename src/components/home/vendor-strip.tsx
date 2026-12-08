"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SiteImage } from "@/lib/images";
import { Photo } from "@/components/ui/photo";

/** A light filmstrip of vendor categories: swipe, drag-scroll, arrow keys or the buttons. */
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
  items: { key: string; label: string; alt: string; image: SiteImage }[];
}) {
  const track = useRef<HTMLUListElement>(null);
  const move = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };
  const btn =
    "inline-flex size-12 items-center justify-center rounded-full border border-brown/25 text-brown transition-colors duration-500 hover:border-brown hover:bg-brown hover:text-ivory";

  return (
    <>
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
        <div>
          <h2 className="reveal text-h2">{title}</h2>
          <p className="reveal mt-4 max-w-md text-[17px] text-muted">{line}</p>
        </div>
        <div className="flex gap-3">
          <button type="button" className={btn} aria-label={prev} onClick={() => move(-1)}>
            <ChevronLeft size={20} strokeWidth={1.25} />
          </button>
          <button type="button" className={btn} aria-label={next} onClick={() => move(1)}>
            <ChevronRight size={20} strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <ul
        ref={track}
        tabIndex={0}
        aria-label={title}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-5 px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:mt-16 xl:scroll-px-[max(2rem,calc((100vw-1320px)/2+2rem))] xl:px-[max(2rem,calc((100vw-1320px)/2+2rem))]"
      >
        {items.map((it, i) => (
          <li key={it.key} className="w-[74%] shrink-0 snap-start sm:w-[42%] lg:w-[27%] xl:w-[23%]">
            <Link href={link} className="group block">
              <div className="zoom relative aspect-[3/4] overflow-hidden rounded-card bg-champagne">
                <Photo image={it.image} alt={it.alt} sizes="(min-width: 1024px) 25vw, 75vw" />
              </div>
              <p className="mt-5 flex items-center justify-between gap-3 font-serif text-[24px] leading-tight">
                <span className="ink-link">{it.label}</span>
                <span aria-hidden="true" className="text-[13px] font-sans text-muted lining-nums tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

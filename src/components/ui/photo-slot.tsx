import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import type { SiteImage } from "@/lib/images";
import { Photo } from "./photo";

/**
 * A frame for photography still to come. With an image it is an ordinary photograph; without
 * one it is a designed champagne panel (inset hairline, arch and a single line motif), so the
 * layout reads as intentional until the real photograph is added in `photoSlots`.
 */
export function PhotoSlot({
  image,
  alt,
  sizes,
  icon: Icon,
  className,
}: {
  image: SiteImage | null;
  alt: string;
  sizes: string;
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <div className={clsx("relative overflow-hidden rounded-card", className)}>
      {image ? (
        <Photo image={image} alt={alt} sizes={sizes} />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,var(--color-paper)_0%,var(--color-champagne-soft)_45%,var(--color-champagne)_100%)]">
          <div className="absolute inset-3 rounded-[calc(var(--radius-card)-0.5rem)] border border-paper/80" />
          <div className="absolute inset-x-[22%] top-[16%] bottom-[16%] rounded-t-full border border-taupe/80" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Icon size={30} strokeWidth={1} className="text-brown/45" />
          </div>
        </div>
      )}
    </div>
  );
}

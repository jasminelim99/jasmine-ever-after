import Image from "next/image";
import clsx from "clsx";
import type { SiteImage } from "@/lib/images";

/** A photograph that fills its (positioned) parent, cropped around its focal point. */
export function Photo({
  image,
  alt,
  sizes,
  eager = false,
  className,
}: {
  image: SiteImage;
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      preload={eager}
      className={clsx("object-cover", className)}
      style={{ objectPosition: image.focus ?? "50% 50%" }}
    />
  );
}

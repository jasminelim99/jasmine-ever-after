import Image from "next/image";
import clsx from "clsx";

/**
 * The Jasmine Ever After swan, the brand's mascot. One approved artwork, kept in
 * /public/images/mascot/: the full illustration, a head-and-crown crop for avatars, and a
 * small icon. The artwork sits on its own warm ivory, so it is shown inside a soft fade
 * (SwanArt) or a round frame (SwanMark) rather than cut out.
 */
const mascot = {
  full: { src: "/images/mascot/swan.jpg", width: 1254, height: 1254 },
  avatar: { src: "/images/mascot/swan-portrait.jpg", width: 512, height: 512 },
  icon: { src: "/images/mascot/swan-mark.png", width: 192, height: 192 },
};

/** The swan in a round frame: assistant avatar, dashboard greeting, empty states. */
export function SwanMark({
  size,
  alt = "",
  className,
  priority = false,
}: {
  size: number;
  alt?: string;
  className?: string;
  priority?: boolean;
}) {
  const art = size <= 48 ? mascot.icon : mascot.avatar;
  return (
    <span
      className={clsx("relative inline-block shrink-0 overflow-hidden rounded-full bg-[#f8ece6] ring-1 ring-gold/35", className)}
      style={{ width: size, height: size }}
    >
      <Image src={art.src} alt={alt} width={size} height={size} sizes={`${size}px`} priority={priority} className="size-full object-cover" />
    </span>
  );
}

/** The whole illustration, its edges fading into the page. */
export function SwanArt({ alt, sizes, className }: { alt: string; sizes: string; className?: string }) {
  return (
    <div className={clsx("relative aspect-square", className)}>
      <Image
        src={mascot.full.src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover [mask-image:radial-gradient(closest-side,#000_72%,transparent_100%)]"
      />
    </div>
  );
}

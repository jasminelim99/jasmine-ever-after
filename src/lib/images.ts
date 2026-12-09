import type { FeatureId } from "@/i18n/paths";

/**
 * Every photograph the site uses, in one place: the Jasmine Ever After brand images
 * supplied by the owner (four scenes, three How It Works step photos, four Inspiration venues and seven Features photos). To change one, replace the file in /public/images/brand/ (or add a
 * new file and point `src` at it) and update its size and focal point here.
 * Sections without a dedicated photograph use typography instead of stock images.
 */
export type SiteImage = {
  src: string;
  width: number;
  height: number;
  /** Focal point for cropping, as CSS object-position. */
  focus?: string;
};

const brand = (file: string, focus: string, width = 1122, height = 1402): SiteImage => ({ src: `/images/brand/${file}`, width, height, focus });

export const images = {
  /** Couple portrait: homepage hero, planner setup. */
  couple: brand("couple-garden-kiss.jpg", "50% 30%"),
  /** Bridal portrait: Wedding Inspiration, accounts page. */
  bride: brand("bride-portrait-bouquet.jpg", "50% 26%"),
  /** Garden ceremony: Wedding Inspiration, closing. */
  ceremony: brand("garden-ceremony-arch.jpg", "50% 42%"),
  /** Reception: Wedding at a Glance, dashboard before the couple adds their photo. */
  reception: brand("reception-table-blush.jpg", "40% 52%"),
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;

/** The four Wedding Inspiration moods, one owner-supplied venue photograph each. */
export const inspirationPhotos = {
  classic: brand("inspiration-classic-elegance.jpg", "50% 50%", 1672, 941),
  minimal: brand("inspiration-modern-minimalist.jpg", "50% 50%", 1671, 941),
  garden: brand("inspiration-garden-romance.jpg", "50% 50%", 1671, 941),
  luxury: brand("inspiration-luxury-glamour.jpg", "50% 50%", 1670, 941),
} satisfies Record<string, SiteImage>;

/** One owner-supplied photograph for each planning tool on the Features page (the owner's seven HD images; shown square so portrait and landscape shots match). */
export const featurePhotos = {
  dashboard: brand("wedding-dashboard.jpg", "50% 22%", 1086, 1449),
  budget: brand("wedding-budget-planner.jpg", "50% 62%", 1086, 1448),
  guests: brand("wedding-guest-management.jpg", "50% 62%", 1086, 1448),
  checklist: brand("wedding-checklist-timeline.jpg", "50% 55%", 1086, 1448),
  vendors: brand("wedding-vendor-management.jpg", "50% 45%", 1199, 1312),
  seating: brand("wedding-seating-arrangement.jpg", "50% 55%", 1199, 1312),
  assistant: brand("ai-wedding-assistant.jpg", "62% 50%", 1448, 1086),
} satisfies Record<FeatureId, SiteImage>;

/**
 * Places designed for photography the owner will supply later. While a slot is `null` the site
 * shows an art-directed champagne panel instead (see `PhotoSlot`), so nothing looks unfinished.
 * To fill one: add the file to /public/images/brand/ and set the slot, e.g.
 *   rings: brand("rings-stationery.jpg", "50% 50%"),
 */
export const photoSlots: Record<"rings" | "stationery" | "florals", SiteImage | null> = {
  /** How It Works, step 1: engagement ring, ring box or invitation suite. */
  rings: brand("step-rings.jpg", "46% 50%", 716, 720),
  /** How It Works, step 2: wedding stationery and planning details on linen. */
  stationery: brand("step-stationery.jpg", "50% 45%", 703, 720),
  /** How It Works, step 3: florals or a quiet moment on the day. */
  florals: brand("step-florals.jpg", "50% 42%", 715, 720),
};

/**
 * Every photograph the site uses, in one place: the four Jasmine Ever After brand images
 * supplied by the owner. To change one, replace the file in /public/images/brand/ (or add a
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

const brand = (file: string, focus: string): SiteImage => ({ src: `/images/brand/${file}`, width: 1122, height: 1402, focus });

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

/**
 * Every photograph the site uses, in one place.
 * To use your own photography: put the file in /public/images/ and change `src` here.
 * Current files are licensed Unsplash stand-ins (Unsplash License: free for commercial use).
 * `unsplash` keeps the original image id so each source can be traced.
 */
export type SiteImage = {
  src: string;
  width: number;
  height: number;
  unsplash?: string;
  /** Focal point for cropping, as CSS object-position. */
  focus?: string;
};

const stock = (file: string, width: number, height: number, unsplash: string, focus?: string): SiteImage => ({
  src: `/images/stock/${file}`,
  width,
  height,
  unsplash,
  focus,
});

export const images = {
  hero: stock("hero-couple-veil.jpg", 2200, 3100, "photo-1546032996-6dfacbacbf3f", "50% 30%"),
  glance: stock("reception-long-table.jpg", 2000, 1333, "photo-1519225421980-715cb0215aed", "50% 50%"),
  howTell: stock("rings-bouquet-hands.jpg", 1400, 933, "photo-1465495976277-4387d4b0b4c6", "40% 50%"),
  howOrganise: stock("ceremony-aisle.jpg", 1400, 934, "photo-1469371670807-013ccf25f16a", "60% 50%"),
  howEnjoy: stock("confetti-celebration.jpg", 1400, 2100, "photo-1583939003579-730e3918a45a", "50% 35%"),
  styleClassic: stock("style-classic.jpg", 1400, 935, "photo-1550005809-91ad75fb315f", "45% 50%"),
  styleMinimal: stock("style-minimal.jpg", 1400, 2100, "photo-1513278974582-3e1b4a4fa21e", "50% 60%"),
  styleGarden: stock("style-garden.jpg", 1400, 935, "photo-1529636798458-92182e662485", "35% 50%"),
  styleLuxury: stock("style-luxury.jpg", 1400, 904, "photo-1519167758481-83f550bb49b3", "50% 50%"),
  vendorVenues: stock("venue-lakeside.jpg", 1200, 798, "photo-1505944357431-27579db47558", "50% 50%"),
  vendorPhotographers: stock("couple-beach.jpg", 1200, 1800, "photo-1537633552985-df8429e8048b", "50% 40%"),
  vendorVideographers: stock("couple-walking-dusk.jpg", 2200, 1467, "photo-1532712938310-34cb3982ef74", "53% 70%"),
  vendorMakeup: stock("bride-bouquet-detail.jpg", 1200, 1800, "photo-1525258946800-98cfd641d0de", "50% 30%"),
  vendorFlorists: stock("bouquet.jpg", 1200, 800, "photo-1494955870715-979ca4f13bf0", "60% 50%"),
  vendorPlanners: stock("ceremony-aisle.jpg", 1400, 934, "photo-1469371670807-013ccf25f16a", "40% 50%"),
  vendorBoutiques: stock("bridal-gown.jpg", 1200, 1800, "photo-1594552072238-b8a33785b261", "50% 50%"),
  assistant: stock("rings-ivory.jpg", 1600, 1067, "photo-1606800052052-a08af7148866", "50% 50%"),
  closing: stock("couple-walking-dusk.jpg", 2200, 1467, "photo-1532712938310-34cb3982ef74", "53% 75%"),
} satisfies Record<string, SiteImage>;

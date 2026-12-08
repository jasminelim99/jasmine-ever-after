/**
 * Every photograph the site uses, in one place.
 * To use your own photography: put the file in /public/images/ and change `src` (and size) here.
 * Current files are licensed Pexels stand-ins (Pexels License: free for commercial use).
 * `pexels` keeps the original photo id so each source can be traced: https://www.pexels.com/photo/<id>/
 */
export type SiteImage = {
  src: string;
  width: number;
  height: number;
  pexels?: number;
  /** Focal point for cropping, as CSS object-position. */
  focus?: string;
};

const photo = (file: string, width: number, height: number, pexels: number, focus?: string): SiteImage => ({
  src: `/images/photos/${file}`,
  width,
  height,
  pexels,
  focus,
});

export const images = {
  hero: photo("bride-white-arches.jpg", 2600, 1733, 5729135, "46% 40%"),
  couple: photo("couple-white-studio.jpg", 1600, 2400, 5729053, "50% 30%"),
  howTell: photo("ring-box-cream.jpg", 1400, 1883, 16975985, "50% 45%"),
  howOrganise: photo("stationery-flatlay.jpg", 1400, 1750, 11503480, "50% 50%"),
  howEnjoy: photo("couple-dancing-lake.jpg", 1800, 1112, 9061879, "52% 40%"),
  styleClassic: photo("bride-bouquet-greenery.jpg", 1400, 2099, 9197321, "50% 40%"),
  styleMinimal: photo("ceremony-white-drapes.jpg", 1400, 2100, 11450795, "50% 50%"),
  styleGarden: photo("garden-floral-arch.jpg", 1400, 2097, 5039336, "50% 45%"),
  styleLuxury: photo("floral-arches-mirror-aisle.jpg", 1400, 1866, 38951530, "50% 50%"),
  vendorVenues: photo("beach-floral-arch.jpg", 1600, 1067, 2788494, "50% 45%"),
  vendorPhotographers: photo("camera-viewfinder.jpg", 1200, 1800, 17057198, "50% 50%"),
  vendorVideographers: photo("videographer-gimbal.jpg", 1200, 1800, 14978585, "50% 40%"),
  vendorMakeup: photo("bride-white-roses.jpg", 1400, 918, 863098, "62% 40%"),
  vendorFlorists: photo("blush-peony-bouquet.jpg", 1200, 1800, 4969982, "50% 55%"),
  vendorPlanners: photo("reception-long-table.jpg", 1600, 1068, 35985198, "45% 50%"),
  vendorBoutiques: photo("gown-by-window.jpg", 1200, 1800, 4374417, "50% 45%"),
  assistant: photo("white-centerpiece.jpg", 1600, 1068, 29040917, "50% 50%"),
  closing: photo("garden-ceremony-chairs.jpg", 1600, 1065, 35985249, "50% 48%"),
  cake: photo("white-rose-cake.jpg", 1400, 1022, 1702373, "50% 50%"),
  tableNumber: photo("table-number-centerpiece.jpg", 1400, 935, 29040932, "40% 55%"),
  rings: photo("rings-white-roses.jpg", 1400, 2100, 13662186, "50% 50%"),
  indexDashboard: photo("couple-floral-wall.jpg", 1400, 2100, 6291011, "50% 35%"),
  indexGuests: photo("couple-beach-walk.jpg", 2600, 1735, 10733485, "50% 55%"),
  indexChecklist: photo("rings-gold-leaf.jpg", 1400, 2100, 10133743, "50% 40%"),
  indexVendors: photo("gown-bouquet-meadow.jpg", 1400, 2098, 1721944, "50% 40%"),
  indexAssistant: photo("garden-ceremony-sky.jpg", 1800, 1198, 35985252, "45% 60%"),
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;

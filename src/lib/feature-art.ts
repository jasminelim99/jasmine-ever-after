import type { FeatureId } from "@/i18n/paths";
import { images, type SiteImage } from "./images";

/** The photograph that represents each planning tool. */
export const featureArt: Record<FeatureId, SiteImage> = {
  dashboard: images.indexDashboard,
  budget: images.cake,
  guests: images.indexGuests,
  checklist: images.indexChecklist,
  vendors: images.indexVendors,
  seating: images.tableNumber,
  assistant: images.indexAssistant,
};

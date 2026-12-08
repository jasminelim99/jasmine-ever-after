import { cacheLife, cacheTag } from "next/cache";
import { getPackageStore } from "./store";
import type { Package } from "./types";

export const PACKAGES_TAG = "packages";

/**
 * The packages shown on the website, cached briefly and refreshed as soon as the team saves a change.
 * Null when they can't be read, so the page asks people to contact us instead of showing a stale price.
 */
export async function publishedPackages(): Promise<Package[] | null> {
  "use cache";
  cacheTag(PACKAGES_TAG);
  cacheLife("minutes");
  try {
    return (await getPackageStore().listPackages()).filter((p) => p.enabled).sort((a, b) => a.sort - b.sort);
  } catch (error) {
    console.error("[packages] read failed", error instanceof Error ? error.message : error);
    return null;
  }
}

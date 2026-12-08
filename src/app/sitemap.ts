import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { siteUrl } from "@/lib/site-url";

const pages = ["", "/features", "/assessment", "/about", "/contact", "/faq", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return pages.flatMap((page) =>
    locales.map((lang) => ({
      url: `${base}/${lang}${page}`,
      alternates: { languages: { en: `${base}/en${page}`, "zh-Hans": `${base}/zh${page}` } },
    })),
  );
}

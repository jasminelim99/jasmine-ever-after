/**
 * The public address of the site, for share previews, the sitemap and robots.txt.
 * NEXT_PUBLIC_SITE_URL wins (set it when a custom domain is connected); on Vercel the
 * project's production domain is used automatically.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (explicit) return explicit;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

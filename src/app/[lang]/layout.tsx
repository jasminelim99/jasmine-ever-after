import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import { htmlLang, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { images } from "@/lib/images";
import { siteUrl } from "@/lib/site-url";
import "../globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const notoSerifSC = Noto_Serif_SC({
  weight: ["500", "600"],
  variable: "--font-noto-serif-sc",
  display: "swap",
  preload: false,
});
const notoSansSC = Noto_Sans_SC({
  weight: ["400", "500"],
  variable: "--font-noto-sans-sc",
  display: "swap",
  preload: false,
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return {
    metadataBase: new URL(siteUrl()),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: { languages: { en: "/en", "zh-Hans": "/zh" } },
    manifest: "/manifest.json",
    // The swan app icon. favicon.ico (browser tab) comes from src/app/favicon.ico.
    icons: {
      icon: [{ url: "/icon-192.png", type: "image/png", sizes: "192x192" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    appleWebApp: { capable: true, title: dict.brand, statusBarStyle: "default" },
    // Next emits the newer mobile-web-app-capable; older iPadOS versions read only this one.
    other: { "apple-mobile-web-app-capable": "yes" },
    openGraph: {
      type: "website",
      siteName: dict.brand,
      title: dict.meta.title,
      description: dict.meta.description,
      locale: locale === "zh" ? "zh_CN" : "en_MY",
      images: [{ url: images.reception.src, width: images.reception.width, height: images.reception.height }],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f3ec",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  return (
    <html
      lang={htmlLang[locale]}
      className={`${cormorant.variable} ${manrope.variable} ${notoSerifSC.variable} ${notoSansSC.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

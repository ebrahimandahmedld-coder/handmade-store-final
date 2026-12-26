import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/cairo";
import "./globals.css";
import { site } from "@/lib/site";
import { CartLink } from "@/components/cart";
import { Toggles } from "@/components/Toggles";
import { getPrefs } from "@/lib/lang";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  openGraph: { siteName: "حِرَف مصر", locale: "ar_EG", type: "website" },
  title: { default: "حِرَف مصر", template: "%s | حِرَف مصر" },
  description: "منتجات وحرف يدوية مصرية من الفخار والتلي والنحاس",
};

/** الهيكل العام: عربي من اليمين لليسار، رأس وتذييل */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, theme, t } = await getPrefs();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-theme={theme}>
      <body className="font-sans antialiased">
        <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="text-2xl font-black text-heading">{t.brand}</Link>
          <nav className="flex flex-wrap items-center gap-4">
            <Link href="/products" className="link font-semibold">{t.products}</Link>
            <Link href="/#categories" className="link font-semibold">{t.categories}</Link>
            <CartLink label={t.cart} />
            <Link href="/track" className="link font-semibold">{t.track}</Link>
            <Toggles lang={lang} light={t.light} dark={t.dark} />
          </nav>
        </header>
        <main>{children}</main>
        <footer className="mt-20 bg-ink px-5 py-8 text-center text-sand"><p>{t.footer}</p>
          <p className="mt-3 flex justify-center gap-5">
            {(["returns", "shipping", "privacy"] as const).map((k) => <Link key={k} href={`/policies/${k}`} className="link">{t[k]}</Link>)}
          </p></footer>
      </body>
    </html>
  );
}

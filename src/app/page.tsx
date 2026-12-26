import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import { getPrefs } from "@/lib/lang";

/** الرئيسية: مقدمة وأقسام. المنتجات تضاف في المرحلة 3 */
export default async function Home() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const regions = [...new Set(products.map((p) => p.region).filter(Boolean))] as string[];
  const { lang, t } = await getPrefs();
  return (
    <>
      <section className="bg-nile text-sand">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <h1 className="max-w-3xl text-4xl font-black leading-snug md:text-6xl md:leading-snug">{t.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8">{t.intro}</p>
          <a href="#categories" className="btn mt-8">{t.browse}</a>
        </div>
      </section>
      <div className="khayamiya" aria-hidden />
      <section id="categories" className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-3xl font-extrabold">{t.categories}</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-3">
          {categories.map((c) => (
            <li key={c.slug} className="tile">
              <Link href={`/products?category=${c.slug}`} className="block">
              <span>{lang === "en" ? c.name_en ?? c.name_ar : c.name_ar}</span></Link></li>
          ))}
        </ul>
      </section>
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-3xl font-extrabold">{t.latest}</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">{products.slice(0, 6).map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>
        <h2 className="mt-16 text-3xl font-extrabold">{t.regions}</h2>
        <div className="mt-6 flex flex-wrap gap-3">{regions.map((r) => <Link key={r} href={`/products?region=${encodeURIComponent(r)}`} className="chip">{r}</Link>)}</div>
      </section>
    </>
  );
}

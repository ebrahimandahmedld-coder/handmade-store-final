import { ProductCard } from "@/components/ProductCard";
import { getCategories } from "@/lib/categories";
import { getPrefs } from "@/lib/lang";
import { filterProducts, getProducts, type Filters } from "@/lib/products";
import Link from "next/link";

/** الكتالوج: فلاتر بنموذج GET، فتظهر في الرابط ويمكن مشاركتها */
export default async function Catalog({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const f = Object.fromEntries(Object.entries(await searchParams).filter(([, v]) => typeof v === "string")) as Filters;
  const [{ lang, t }, all, cats] = await Promise.all([getPrefs(), getProducts(), getCategories()]);
  const list = filterProducts(all, f);
  const regions = [...new Set(all.map((p) => p.region).filter(Boolean))] as string[];
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-heading">{t.products}</h1>
      <form key={JSON.stringify(f)} className="mt-6 flex flex-wrap items-center gap-3">
        <input name="q" defaultValue={f.q} placeholder={t.search} aria-label={t.search} className="field" />
        <select name="category" defaultValue={f.category} aria-label={t.categories} className="field">
          <option value="">{t.categories}</option>
          {cats.map((c) => <option key={c.slug} value={c.slug}>{(lang === "en" && c.name_en) || c.name_ar}</option>)}
        </select>
        <select name="region" defaultValue={f.region} aria-label={t.region} className="field">
          <option value="">{t.region}</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select name="type" defaultValue={f.type} aria-label={t.availability} className="field">
          <option value="">{t.availability}</option><option value="ready">{t.ready}</option><option value="custom">{t.custom}</option>
        </select>
        <input name="min" type="number" min="0" defaultValue={f.min} placeholder={t.min} aria-label={t.min} className="field w-28" />
        <input name="max" type="number" min="0" defaultValue={f.max} placeholder={t.max} aria-label={t.max} className="field w-28" />
        <label className="flex gap-2"><input type="checkbox" name="gift" value="1" defaultChecked={f.gift === "1"} />{t.gift}</label>
        <button className="btn">{t.apply}</button>
        <Link href="/products" className="link">{t.clear}</Link>
      </form>
      {list.length
        ? <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>
        : <p className="mt-10">{t.empty}</p>}
    </div>
  );
}

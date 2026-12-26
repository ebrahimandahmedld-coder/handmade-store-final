import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { getPrefs } from "@/lib/lang";
import { getProducts } from "@/lib/products";

/** قصة الحرفي ومنتجاته (يظهر الحرفي الذي له منتجات نشطة) */
export default async function ArtisanPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, { lang }, all] = await Promise.all([params, getPrefs(), getProducts()]);
  const list = all.filter((p) => p.artisans?.id === id);
  const a = list[0]?.artisans;
  if (!a) notFound();
  const en = lang === "en";
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-black text-heading">{(en && a.name_en) || a.name_ar}</h1>
      <p>{a.region}</p>
      <p className="mt-4 max-w-2xl leading-8">{(en && a.story_en) || a.story_ar}</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">{list.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>
    </div>
  );
}

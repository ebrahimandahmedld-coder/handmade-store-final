import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/cart";
import { getPrefs } from "@/lib/lang";
import { getProducts } from "@/lib/products";

/** عنوان ووصف وصورة المشاركة لكل منتج */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, all] = await Promise.all([params, getProducts()]);
  const p = all.find((x) => x.slug === slug);
  return p ? { title: p.title_ar, description: p.description_ar?.slice(0, 160), openGraph: { images: p.images.slice(0, 1) } } : {};
}

/** صفحة المنتج: معرض صور، الخيارات والأسعار، مدة التصنيع، قصة الحرفي */
export default async function ProductPage({ params, searchParams }:
  { params: Promise<{ slug: string }>; searchParams: Promise<{ img?: string }> }) {
  const [{ slug }, { img }, { lang, t }, all] = await Promise.all([params, searchParams, getPrefs(), getProducts()]);
  const p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  const en = lang === "en";
  const title = (en && p.title_en) || p.title_ar;
  const shown = p.images[Number(img) || 0] ?? p.images[0];
  const a = p.artisans;
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-xl">
          {shown ? <Image src={shown} alt={title} fill priority sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
            : <div className="khayamiya !h-full opacity-30" />}
        </div>
        {p.images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">
          {p.images.map((src, i) => <Link key={src} href={`?img=${i}`} scroll={false} className="chip !p-1">
            <Image src={src} alt={`${title} ${i + 1}`} width={64} height={64} className="rounded-full object-cover" /></Link>)}
        </div>}
      </div>
      <div className="space-y-4">
        <h1 className="text-3xl font-black text-heading">{title}</h1>
        <p>{p.region} {p.materials && `، ${p.materials}`}</p>
        <ul className="space-y-2">
          {p.product_variants.map((v) => (
            <li key={v.id} className="field flex flex-wrap items-center justify-between gap-3">
              <span>{en && v.name_ar === "قياسي" ? "Standard" : v.name_ar}</span>
              <b className="text-clay">{Number(v.price_egp).toLocaleString("en")} {t.egp}</b>
              <span>{p.is_made_to_order ? t.custom : v.stock > 0 ? t.ready : t.soldOut}</span>
              {(p.is_made_to_order || v.stock > 0) && <AddToCart item={{ id: v.id, title: `${title} - ${v.name_ar}`, price: Number(v.price_egp) }} label={t.add} done={t.added} />}
            </li>))}
        </ul>
        {p.is_made_to_order && p.lead_time_days && <p className="font-bold">{t.lead}: {p.lead_time_days} {t.days}</p>}
        <p className="leading-8">{(en && p.description_en) || p.description_ar}</p>
        <p className="border-y border-brass py-3 text-sm">{t.variance}</p>
        {!!p.reviews?.length && <section><h2 className="font-bold">{t.reviews}</h2>
          {p.reviews.map((r, i) => <p key={i}>{"★".repeat(r.rating)} {r.comment}</p>)}</section>}
        {a && <Link href={`/artisans/${a.id}`} className="card block p-4">
          <b>{(en && a.name_en) || a.name_ar}</b>
          <p className="line-clamp-3 mt-1">{(en && a.story_en) || a.story_ar}</p></Link>}
      </div>
    </div>
  );
}

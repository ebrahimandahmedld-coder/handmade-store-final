import Image from "next/image";
import Link from "next/link";
import { minPrice, type Product } from "@/lib/products";
import { dict, type Lang } from "@/lib/i18n";

/** كارت منتج: صورة أو مكان مؤقت، الاسم والسعر */
export function ProductCard({ p, lang }: { p: Product; lang: Lang }) {
  const title = (lang === "en" && p.title_en) || p.title_ar;
  return (
    <Link href={`/products/${p.slug}`} className="card">
      <div className="relative aspect-square overflow-hidden">
        {p.images[0]
          ? <Image src={p.images[0]} alt={title} fill sizes="(max-width:640px) 100vw, 33vw" className="zoom object-cover" />
          : <div className="zoom khayamiya !h-full opacity-30" />}
      </div>
      <div className="p-4">
        <h3 className="font-bold">{title}</h3>
        <p className="mt-1 font-extrabold text-clay">{minPrice(p).toLocaleString("en")} {dict[lang].egp}</p>
      </div>
    </Link>
  );
}

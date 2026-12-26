import { createClient } from "@supabase/supabase-js";

export type Artisan = { id: string; name_ar: string; name_en: string | null; story_ar: string | null; story_en: string | null; region: string | null };
export type Product = {
  slug: string; title_ar: string; title_en: string | null; description_ar: string | null; description_en: string | null;
  region: string | null; materials: string | null; images: string[]; is_made_to_order: boolean; is_gift_ready: boolean;
  lead_time_days: number | null; categories: { slug: string } | null; artisans: Artisan | null;
  reviews?: { rating: number; comment: string | null }[];
  product_variants: { id: string; name_ar: string; price_egp: number; stock: number }[];
};
export type Filters = Partial<Record<"q" | "category" | "region" | "min" | "max" | "type" | "gift", string>>;

const sample = (slug: string, title_ar: string, title_en: string, category: string, region: string, price: number, mto = false): Product => ({
  slug, title_ar, title_en, region, description_ar: null, description_en: null, materials: null, images: [],
  is_made_to_order: mto, is_gift_ready: false, lead_time_days: mto ? 14 : null, categories: { slug: category }, artisans: null,
  product_variants: [{ id: `00000000-0000-4000-8000-${String(price).padStart(12, "0")}`, name_ar: "قياسي", price_egp: price, stock: mto ? 0 : 5 }],
});
const samples = [
  sample("tunis-plate", "طبق فخار من قرية تونس", "Tunis Village pottery plate", "pottery", "الفيوم", 350),
  sample("akhmim-shawl", "شال تلي أخميمي", "Akhmim Tally shawl", "tally", "سوهاج", 1800, true),
  sample("brass-lantern", "فانوس نحاس منقوش", "Engraved brass lantern", "brass", "القاهرة", 950),
];

/** كل المنتجات النشطة (RLS تخفي الباقي). بيانات تجريبية قبل ربط Supabase */
export async function getProducts(): Promise<Product[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return samples;
  const { data, error } = await createClient(url, key).from("products")
    .select("*, categories(slug), artisans(*), product_variants(id,name_ar,price_egp,stock), reviews(rating,comment)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`products: ${error.message}`);
  return (data as Product[]).filter((p) => p.product_variants.length);
}

export const minPrice = (p: Product) => Math.min(...p.product_variants.map((v) => Number(v.price_egp)));

/** فلترة حسب قيم الرابط. القيم الفارغة أو غير الرقمية تُتجاهل */
export function filterProducts(list: Product[], f: Filters) {
  const q = f.q?.trim().toLowerCase();
  return list.filter((p) =>
    (!q || `${p.title_ar} ${p.title_en ?? ""}`.toLowerCase().includes(q)) &&
    (!f.category || p.categories?.slug === f.category) &&
    (!f.region || p.region === f.region) &&
    (!(Number(f.min) > 0) || minPrice(p) >= Number(f.min)) &&
    (!(Number(f.max) > 0) || minPrice(p) <= Number(f.max)) &&
    (f.type !== "ready" || !p.is_made_to_order) && (f.type !== "custom" || p.is_made_to_order) &&
    (f.gift !== "1" || p.is_gift_ready));
}

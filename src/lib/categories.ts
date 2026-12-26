import { createClient } from "@supabase/supabase-js";
export type Category = { slug: string; name_ar: string; name_en: string | null };
const fallback: Category[] = [{ slug: "pottery", name_ar: "فخار", name_en: "Pottery" }, { slug: "tally", name_ar: "تلي", name_en: "Tally" }, { slug: "brass", name_ar: "نحاس", name_en: "Brass" }];
/** أقسام المتجر من Supabase، أو أقسام تجريبية قبل ربط الحساب */
export async function getCategories(): Promise<Category[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return fallback;
  const { data, error } = await createClient(url, key).from("categories").select("slug,name_ar,name_en").order("id");
  if (error) console.error("categories:", error.message);
  return data?.length ? data : fallback;
}

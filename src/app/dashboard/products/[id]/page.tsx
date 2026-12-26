import { notFound } from "next/navigation";
import { ProductForm } from "@/components/ProductForm";
import { requireAdmin } from "@/lib/admin-guard";
export default async function Edit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const db = await requireAdmin();
  const { id } = await params;
  const [p, c, a, q] = await Promise.all([
    id === "new" ? { data: null } : db.from("products").select("*, product_variants(*)").eq("id", id).single(),
    db.from("categories").select("id,name_ar"), db.from("artisans").select("id,name_ar"), searchParams]);
  if (id !== "new" && !p.data) notFound();
  return <>{q.saved && <p role="status" className="field mb-4">المنتج اتحفظ.</p>}<ProductForm key={JSON.stringify(p.data)} product={p.data} categories={c.data ?? []} artisans={a.data ?? []} /></>;
}

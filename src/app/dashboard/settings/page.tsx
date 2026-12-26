import Link from "next/link";
import { addArtisan, moderate, saveRate } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/admin-guard";
export default async function Settings() {
  const db = await requireAdmin();
  const [products, reviews, rates] = await Promise.all([
    db.from("products").select("id,title_ar,is_active").order("created_at", { ascending: false }),
    db.from("reviews").select("*").eq("is_approved", false),
    db.from("shipping_rates").select("*").order("governorate")]);
  return (
    <div className="space-y-8">
      <section><h2 className="text-xl font-bold">المنتجات</h2>
        {products.data?.map((p) => <p key={p.id}><Link className="link" href={`/dashboard/products/${p.id}`}>{p.title_ar}</Link>{!p.is_active && " (مخفي)"}</p>)}</section>
      <section><h2 className="text-xl font-bold">تقييمات للمراجعة</h2>
        {reviews.data?.map((r) => <form key={r.id} action={moderate} className="field my-2 flex flex-wrap gap-2">
          <input type="hidden" name="id" value={r.id} /><span>{r.rating}★ {r.comment}</span>
          <button name="op" value="approve" className="chip">نشر</button><button name="op" value="delete" className="chip">حذف</button></form>)}</section>
      <form action={addArtisan} className="grid gap-2"><h2 className="text-xl font-bold">إضافة حرفي</h2>
        <input name="name_ar" required placeholder="الاسم" className="field" /><input name="name_en" placeholder="Name" className="field" />
        <input name="region" placeholder="المنطقة" className="field" /><textarea name="story_ar" placeholder="القصة" className="field" />
        <textarea name="story_en" placeholder="Story" className="field" /><button className="btn">إضافة</button></form>
      <section><h2 className="text-xl font-bold">أسعار الشحن</h2>
        {rates.data?.map((r) => <form key={r.governorate} action={saveRate} className="my-1 flex items-center gap-2">
          <input type="hidden" name="gov" value={r.governorate} /><span className="w-32">{r.governorate}</span>
          <input name="fee" type="number" min="0" defaultValue={r.fee_egp} aria-label={r.governorate} className="field w-24" />
          <label><input type="checkbox" name="active" defaultChecked={r.is_active} /> متاح</label><button className="chip">حفظ</button></form>)}</section>
    </div>
  );
}

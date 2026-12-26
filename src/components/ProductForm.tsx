"use client";
import { useState } from "react";
import { saveProduct } from "@/lib/actions/admin";
import { createClient } from "@/lib/supabase/client";

type V = { id?: string; name_ar: string; price_egp: number | string; stock: number | string; oldStock?: number };
type Opt = { id: string | number; name_ar: string };
const fields = { title_ar: "الاسم بالعربي", title_en: "الاسم بالإنجليزي", slug: "الرابط (حروف إنجليزي وشرطات)", description_ar: "الوصف", description_en: "الوصف بالإنجليزي", region: "المنطقة", materials: "الخامات" };

/** يصغر الصورة (أقصى ضلع 1600) ويحولها WebP قبل الرفع */
async function compress(file: File) {
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("image"))), "image/webp", 0.82));
}

export function ProductForm({ product, categories, artisans }: { product: any; categories: Opt[]; artisans: Opt[] }) {
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [variants, setVariants] = useState<V[]>(product?.product_variants.map((v: V) => ({ ...v, oldStock: v.stock })) ?? [{ name_ar: "قياسي", price_egp: "", stock: 1 }]);
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);

  async function upload(files: FileList | null) {
    setBusy(true);
    try {
      const bucket = createClient().storage.from("craft-images");
      for (const file of Array.from(files ?? [])) {
        const path = `${crypto.randomUUID()}.webp`;
        const blob = await compress(file);
        const { error } = await bucket.upload(path, blob, { contentType: blob.type });
        if (error) throw error;
        setImages((x) => [...x, bucket.getPublicUrl(path).data.publicUrl]);
      }
    } catch { setMsg("رفع الصورة فشل."); }
    setBusy(false);
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const error = await saveProduct({ ...d, id: product?.id, images, variants, artisan_id: d.artisan_id || null,
      lead_time_days: d.lead_time_days || null, is_made_to_order: !!d.is_made_to_order, is_gift_ready: !!d.is_gift_ready, is_active: !!d.is_active });
    setMsg(error ?? ""); setBusy(false);
  }
  const edit = (i: number, k: keyof V, val: string) => setVariants(variants.map((v, j) => j === i ? { ...v, [k]: k === "name_ar" || val === "" ? val : Number(val) } : v));
  return (
    <form onSubmit={submit} className="grid gap-3">
      {Object.entries(fields).map(([k, label]) => <label key={k} className="grid">{label}
        <input name={k} defaultValue={product?.[k] ?? ""} className="field" /></label>)}
      <select name="category_id" required defaultValue={product?.category_id} aria-label="القسم" className="field">
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select>
      <select name="artisan_id" defaultValue={product?.artisan_id ?? ""} aria-label="الحرفي" className="field">
        <option value="">بدون حرفي</option>{artisans.map((a) => <option key={a.id} value={a.id}>{a.name_ar}</option>)}</select>
      {([["is_active", "ظاهر في المتجر"], ["is_made_to_order", "يصنع حسب الطلب"], ["is_gift_ready", "مناسب للهدايا"]] as const).map(([k, l]) =>
        <label key={k}><input type="checkbox" name={k} defaultChecked={product ? product[k] : k === "is_active"} /> {l}</label>)}
      <input name="lead_time_days" type="number" min="1" defaultValue={product?.lead_time_days ?? ""} placeholder="مدة التصنيع بالأيام" className="field" />
      <p className="font-bold">الخيارات: الاسم، السعر، المخزون</p>
      {variants.map((v, i) => <div key={v.id ?? i} className="flex gap-2">
        {(["name_ar", "price_egp", "stock"] as const).map((k) => <input key={k} required value={v[k]} aria-label={k} type={k === "name_ar" ? "text" : "number"} min="0" onChange={(e) => edit(i, k, e.target.value)} className="field w-1/3" />)}</div>)}
      <button type="button" className="chip" onClick={() => setVariants([...variants, { name_ar: "", price_egp: "", stock: 0 }])}>خيار جديد</button>
      <input type="file" accept="image/*" multiple onChange={(e) => upload(e.target.files)} aria-label="صور المنتج" />
      <div className="flex flex-wrap gap-2">{images.map((src) => <button type="button" key={src} title="حذف" onClick={() => setImages(images.filter((x) => x !== src))}>
        {/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt="صورة المنتج (اضغط للحذف)" width={80} height={80} /></button>)}</div>
      <p role="alert">{msg}</p><button disabled={busy} className="btn">حفظ المنتج</button>
    </form>
  );
}

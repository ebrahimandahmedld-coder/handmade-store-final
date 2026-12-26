"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { createClient } from "@/lib/supabase/server";
import { productSchema } from "@/lib/validations/product";

const done = (error: { message: string } | null) => { if (error) throw new Error(error.message); revalidatePath("/", "layout"); };
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function login(_: string, f: FormData) {
  const { error } = await (await createClient()).auth.signInWithPassword({ email: text(f, "email"), password: text(f, "password") });
  if (error) return "البريد أو كلمة السر غلط.";
  redirect("/dashboard");
}
export async function logout() { await (await createClient()).auth.signOut(); redirect("/login"); }

export async function saveProduct(input: unknown): Promise<string> {
  const db = await requireAdmin();
  const p = productSchema.safeParse(input);
  if (!p.success) return "راجع: " + p.error.issues.map((i) => i.path.join(".")).join("، ");
  const { id, variants, ...row } = p.data;
  const saved = await (id ? db.from("products").update(row).eq("id", id) : db.from("products").insert(row)).select("id").single();
  if (saved.error) return saved.error.code === "23505" ? "الرابط (slug) مستخدم قبل كده." : saved.error.message;
  for (const { id: vid, oldStock, stock, ...v } of variants) {
    // المخزون يتعدل فقط لو المدير غيره، وبشرط ألا يكون تغير بسبب طلب جديد
    let res;
    if (!vid) res = await db.from("product_variants").insert({ ...v, stock, product_id: saved.data.id });
    else if (stock === oldStock) res = await db.from("product_variants").update(v).eq("id", vid);
    else {
      res = await db.from("product_variants").update({ ...v, stock }).eq("id", vid).eq("stock", oldStock!).select("id");
      if (!res.error && !res.data?.length) return "المخزون اتغير بسبب طلب جديد. حدّث الصفحة وعدّل تاني.";
    }
    if (res.error) return res.error.message;
  }
  revalidatePath("/", "layout");
  redirect("/dashboard/products/" + saved.data.id + "?saved=1");
}
export async function setStatus(f: FormData) {
  const db = await requireAdmin();
  const status = z.enum(["pending_confirmation", "confirmed", "crafting", "shipped", "delivered", "cancelled"]).parse(f.get("status"));
  done((await db.from("orders").update({ status }).eq("id", z.uuid().parse(f.get("id")))).error);
}
export async function saveRate(f: FormData) {
  const db = await requireAdmin();
  const fee_egp = z.coerce.number().min(0).parse(f.get("fee"));
  done((await db.from("shipping_rates").update({ fee_egp, is_active: f.get("active") === "on" }).eq("governorate", text(f, "gov"))).error);
}
export async function moderate(f: FormData) {
  const db = await requireAdmin();
  const id = z.uuid().parse(f.get("id"));
  done((f.get("op") === "approve" ? await db.from("reviews").update({ is_approved: true }).eq("id", id)
    : await db.from("reviews").delete().eq("id", id)).error);
}
export async function addArtisan(f: FormData) {
  const db = await requireAdmin();
  done((await db.from("artisans").insert({ name_ar: z.string().min(2).parse(text(f, "name_ar")), name_en: text(f, "name_en") || null,
    region: text(f, "region") || null, story_ar: text(f, "story_ar"), story_en: text(f, "story_en") || null })).error);
}

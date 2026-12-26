"use server";
import { adminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { orderSchema, reviewSchema, trackSchema } from "@/lib/validations/order";

const CODES = ["TOO_MANY_PENDING", "OUT_OF_STOCK", "UNAVAILABLE", "NO_SHIPPING", "NOT_ELIGIBLE"];
const code = (m: string) => CODES.find((c) => m.includes(c)) ?? "FAILED";

/** Turnstile: يتخطى التحقق فقط لو المفتاح السري غير مضبوط */
async function human(token: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body: new URLSearchParams({ secret, response: token }) });
  return (await res.json()).success === true;
}

/** إنشاء طلب. الأسعار والمخزون تحسب داخل create_order */
export async function placeOrder(input: unknown, token: string) {
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) return { error: "INVALID" };
  if (!(await human(token))) return { error: "CAPTCHA" };
  const db = adminClient();
  if (!db) return { error: "NOT_CONFIGURED" };
  const { data: auth } = await (await createClient()).auth.getUser();
  const { requestId, customer, items } = parsed.data;
  const { data, error } = await db.rpc("create_order",
    { p_customer: customer, p_items: items, p_request_id: requestId, p_user: auth.user?.id ?? null });
  return error ? { error: code(error.message) } : { orderNo: data as string };
}

export type Tracked = { order_no: string; status: string; total: number; shipping_fee: number;
  items: { id: string; title: string; quantity: number; unit_price: number }[] };

/** تتبع الطلب برقمه والتليفون */
export async function trackOrder(input: unknown) {
  const p = trackSchema.safeParse(input), db = adminClient();
  if (!p.success) return { error: "INVALID" };
  if (!db) return { error: "NOT_CONFIGURED" };
  const { data, error } = await db.rpc("track_order", { p_no: p.data.orderNo, p_phone: p.data.phone });
  return error || !data ? { error: "NOT_FOUND" } : { order: data as Tracked };
}

/** تقييم بعد الاستلام؛ يظهر بعد موافقة المدير */
export async function sendReview(input: unknown) {
  const p = reviewSchema.safeParse(input), db = adminClient();
  if (!p.success || !db) return { error: "INVALID" };
  const { orderNo, phone, itemId, rating, comment } = p.data;
  const { error } = await db.rpc("submit_review", { p_no: orderNo, p_phone: phone, p_item: itemId, p_rating: rating, p_comment: comment });
  return error ? { error: code(error.message) } : {};
}

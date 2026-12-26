import "server-only";
import { createClient } from "@supabase/supabase-js";
/** عميل بالمفتاح السري: للسيرفر فقط. يرجع null قبل الإعداد */
export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
/** عميل السيرفر بجلسة المستخدم الحالي (RLS مفعلة) */
export async function createClient() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // Server Components لا تكتب كوكيز؛ proxy.ts يتولى تحديث الجلسة
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
      },
    },
  });
}

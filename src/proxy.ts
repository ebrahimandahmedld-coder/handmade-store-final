import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
/**
 * يحدث الجلسة ويمنع غير المسجلين من /dashboard.
 * التحقق من صلاحية المدير يتم داخل صفحات اللوحة وسياسات RLS (المرحلة 5).
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const toLogin = () => NextResponse.redirect(new URL("/login", request.url));
  if (!url || !key) return toLogin(); // بدون إعداد: اللوحة مقفولة
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  return data?.claims ? response : toLogin();
}
export const config = { matcher: ["/dashboard/:path*"] };

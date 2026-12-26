import { createBrowserClient } from "@supabase/ssr";
/** عميل المتصفح: بالمفتاح العام، وتحميه سياسات RLS */
export const createClient = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);

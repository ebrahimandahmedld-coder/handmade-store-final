import Link from "next/link";
import { logout } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/admin-guard";
export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div dir="rtl" className="mx-auto max-w-4xl px-5 py-8">
      <nav className="mb-6 flex flex-wrap gap-4 font-bold">
        <Link href="/dashboard">الطلبات</Link><Link href="/dashboard/products/new">منتج جديد</Link>
        <Link href="/dashboard/settings">المنتجات والإعدادات</Link>
        <form action={logout}><button>خروج</button></form>
      </nav>{children}
    </div>
  );
}

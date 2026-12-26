import { setStatus } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/admin-guard";
import { dict } from "@/lib/i18n";
export default async function Orders() {
  const db = await requireAdmin();
  const { data, error } = await db.from("orders").select("*, order_items(id,title,quantity)").order("created_at", { ascending: false }).limit(1000);
  if (error) throw new Error(error.message);
  const delivered = data.filter((o) => o.status === "delivered");
  return (
    <>
      <p className="field mb-6">مبيعات متسلمة (بدون الشحن): <b>{delivered.reduce((s, o) => s + Number(o.subtotal), 0).toLocaleString("en")} ج.م</b>، طلبات متسلمة: {delivered.length}، في انتظار التأكيد: {data.filter((o) => o.status === "pending_confirmation").length}</p>
      {data.slice(0, 100).map((o) => (
        <article key={o.id} className="field mb-3">
          <b><bdi>{o.order_no}</bdi></b> {o.customer_name}، <a className="link" href={`https://wa.me/2${o.customer_phone}`} target="_blank" rel="noreferrer"><bdi>{o.customer_phone}</bdi> (واتساب)</a>
          <p>{o.governorate}، {o.address} {o.notes}</p>
          <p>{o.order_items.map((i: { title: string; quantity: number }) => `${i.title} × ${i.quantity}`).join("، ")} | الإجمالي {o.total} ج.م</p>
          <form key={o.status} action={setStatus} className="mt-2 flex gap-2">
            <input type="hidden" name="id" value={o.id} />
            <select name="status" defaultValue={o.status} disabled={o.status === "cancelled"} aria-label="الحالة" className="field">
              {Object.entries(dict.ar.status).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <button className="chip" disabled={o.status === "cancelled"}>حفظ</button>
          </form>
        </article>))}
      {!data.length && <p>لسه مفيش طلبات.</p>}
    </>
  );
}

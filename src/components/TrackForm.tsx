"use client";
import { useState } from "react";
import { sendReview, trackOrder, type Tracked } from "@/lib/actions/orders";
import { dict, type Lang } from "@/lib/i18n";

export function TrackForm({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const [order, setOrder] = useState<Tracked>(), [phone, setPhone] = useState(""), [msg, setMsg] = useState("");
  const data = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; };
  return (
    <>
      <form className="grid gap-3" onSubmit={async (e) => {
        const d = data(e); setMsg(""); const r = await trackOrder(d); setOrder(r.order); setPhone(d.phone);
        if (r.error) setMsg(t.errors[r.error as keyof typeof t.errors]);
      }}>
        <input name="orderNo" required placeholder={t.orderNo} aria-label={t.orderNo} className="field" />
        <input name="phone" required type="tel" placeholder={t.phone} aria-label={t.phone} className="field" />
        <button className="btn">{t.track}</button>
      </form>
      <p role="status" className="mt-3 font-bold">{msg}</p>
      {order && <div className="mt-6 space-y-3">
        <p className="text-xl font-bold">{t.status[order.status as keyof typeof t.status]}</p>
        <p>{t.total}: {order.total} {t.egp}</p>
        {order.items.map((i) => <div key={i.id} className="field">
          <p>{i.title} × {i.quantity}</p>
          {order.status === "delivered" && <form className="mt-2 flex flex-wrap gap-2" onSubmit={async (e) => {
            const r = await sendReview({ ...data(e), itemId: i.id, orderNo: order.order_no, phone });
            setMsg(r.error ? t.reviewFail : t.reviewSent);
          }}>
            <select name="rating" aria-label={t.rating} className="field">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select>
            <input name="comment" maxLength={1000} placeholder={t.comment} aria-label={t.comment} className="field" />
            <button className="chip">{t.send}</button>
          </form>}
        </div>)}
      </div>}
    </>
  );
}

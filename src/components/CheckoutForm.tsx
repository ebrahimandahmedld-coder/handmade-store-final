"use client";
import Link from "next/link";
import Script from "next/script";
import { useMemo, useState } from "react";
import { placeOrder } from "@/lib/actions/orders";
import { dict, type Lang } from "@/lib/i18n";
import { setCart, useCart } from "./cart";

export function CheckoutForm({ lang, rates }: { lang: Lang; rates: { governorate: string; fee_egp: number }[] }) {
  const t = dict[lang], cart = useCart();
  const [gov, setGov] = useState(""), [msg, setMsg] = useState(""), [orderNo, setOrderNo] = useState(""), [busy, setBusy] = useState(false);
  // معرف جديد كلما تغيرت السلة، ويثبت عند إعادة المحاولة
  const requestId = useMemo(() => (cart.length ? crypto.randomUUID() : ""), [cart]);
  const fee = Number(rates.find((r) => r.governorate === gov)?.fee_egp ?? 0);
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const r = await placeOrder({ requestId, items: cart.map((i) => ({ variant_id: i.id, quantity: i.qty })),
        customer: { name: d.name, phone: d.phone, governorate: gov, address: d.address, notes: d.notes } }, d["cf-turnstile-response"] ?? "");
      if (r.orderNo) { setOrderNo(r.orderNo); setCart([]); }
      else setMsg(t.errors[r.error as keyof typeof t.errors] ?? t.errors.FAILED);
    } catch { setMsg(t.errors.FAILED); }
    (window as { turnstile?: { reset(): void } }).turnstile?.reset();
    setBusy(false);
  }
  if (orderNo) return <div role="status"><p className="text-xl font-bold">{t.ordered} <bdi>{orderNo}</bdi></p>
    <p className="my-3">{t.confirmNote}</p><Link href="/track" className="btn">{t.track}</Link></div>;
  if (!cart.length) return <p>{t.emptyCart} <Link href="/products" className="link font-bold">{t.products}</Link></p>;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <ul className="space-y-3">{cart.map((i) => (
        <li key={i.id} className="field flex flex-wrap items-center justify-between gap-2">
          <span>{i.title}</span>
          <input type="number" min={1} max={20} value={i.qty} aria-label={t.qty} className="field w-20"
            onChange={(e) => setCart(cart.map((x) => x.id === i.id ? { ...x, qty: Math.min(20, Math.max(1, Math.floor(+e.target.value) || 1)) } : x))} />
          <b>{(i.price * i.qty).toLocaleString("en")} {t.egp}</b>
          <button type="button" className="link" onClick={() => setCart(cart.filter((x) => x.id !== i.id))}>{t.remove}</button>
        </li>))}</ul>
      <form onSubmit={submit} className="grid gap-3">
        <input name="name" required minLength={3} autoComplete="name" placeholder={t.name} aria-label={t.name} className="field" />
        <input name="phone" required type="tel" autoComplete="tel" placeholder={t.phone} aria-label={t.phone} className="field" />
        <select required value={gov} onChange={(e) => setGov(e.target.value)} aria-label={t.gov} className="field">
          <option value="">{t.gov}</option>{rates.map((r) => <option key={r.governorate}>{r.governorate}</option>)}</select>
        <textarea name="address" required minLength={10} placeholder={t.address} aria-label={t.address} className="field" />
        <textarea name="notes" maxLength={500} placeholder={t.notes} aria-label={t.notes} className="field" />
        <p>{t.subtotal}: {sub.toLocaleString("en")} {t.egp}<br />{t.shipping}: {gov ? `${fee} ${t.egp}` : t.gov}</p>
        <p className="text-xl font-black">{t.total}: {(sub + fee).toLocaleString("en")} {t.egp}</p>
        <p>{t.cod}</p>
        {siteKey && <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" /><div className="cf-turnstile" data-sitekey={siteKey} /></>}
        <p role="alert" className="font-bold text-clay">{msg}</p>
        <button disabled={busy} className="btn disabled:opacity-60">{busy ? t.sending : t.order}</button>
      </form>
    </div>
  );
}

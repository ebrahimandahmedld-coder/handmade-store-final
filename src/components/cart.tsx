"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

export type Item = { id: string; title: string; price: number; qty: number };
const EMPTY: Item[] = [];
let cache: Item[] | null = null;
const subs = new Set<() => void>();
const read = () => {
  if (cache) return cache;
  try { const v = JSON.parse(localStorage.getItem("cart") ?? "[]"); cache = Array.isArray(v) ? v : []; } catch { cache = []; }
  return cache!;
};
/** يحفظ السلة في المتصفح (للعرض فقط؛ السيرفر يعيد حساب الأسعار) */
export const setCart = (next: Item[]) => {
  cache = next;
  try { localStorage.setItem("cart", JSON.stringify(next)); } catch {}
  subs.forEach((f) => f());
};
export const useCart = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, read, () => EMPTY);

export function AddToCart({ item, label, done }: { item: Omit<Item, "qty">; label: string; done: string }) {
  const [added, setAdded] = useState(false);
  const cart = useCart();
  useEffect(() => { if (added) { const t = setTimeout(() => setAdded(false), 3000); return () => clearTimeout(t); } }, [added]);
  const add = () => {
    const old = cart.find((i) => i.id === item.id);
    setCart(old ? cart.map((i) => i.id === item.id ? { ...i, qty: Math.min(20, i.qty + 1) } : i) : [...cart, { ...item, qty: 1 }]);
    setAdded(true);
  };
  return added ? <Link href="/checkout" className="chip">{done}</Link> : <button type="button" onClick={add} className="chip">{label}</button>;
}
export function CartLink({ label }: { label: string }) {
  const n = useCart().reduce((s, i) => s + i.qty, 0);
  return <Link href="/checkout" className="link font-semibold">{label}{n > 0 && ` (${n})`}</Link>;
}

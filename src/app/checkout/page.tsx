import { createClient } from "@supabase/supabase-js";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getPrefs } from "@/lib/lang";

export default async function Checkout() {
  const { lang, t } = await getPrefs();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let rates = [{ governorate: "القاهرة", fee_egp: 60 }, { governorate: "الغربية", fee_egp: 80 }, { governorate: "أسوان", fee_egp: 110 }];
  if (url && key) {
    const { data, error } = await createClient(url, key).from("shipping_rates").select("governorate,fee_egp");
    if (error) throw new Error(error.message);
    rates = data;
  }
  return <div className="mx-auto max-w-6xl px-5 py-10"><h1 className="mb-6 text-3xl font-extrabold text-heading">{t.cart}</h1><CheckoutForm lang={lang} rates={rates} /></div>;
}

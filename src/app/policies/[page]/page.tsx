import { notFound } from "next/navigation";
import { getPrefs } from "@/lib/lang";
import { site } from "@/lib/site";

// صياغة استرشادية: راجعها مع محامي قبل الإطلاق
const pages: Record<string, { ar: [string, string[]]; en: [string, string[]] }> = {
  returns: {
    ar: ["الاستبدال والاسترجاع", ["لك حق استبدال أو إرجاع المنتج خلال 14 يوم من استلامه وفق قانون حماية المستهلك 181 لسنة 2018، بشرط أن يكون بحالته الأصلية.", "المنتج المعيب أو المخالف للمواصفات: خلال 30 يوم.", "توجد استثناءات قانونية، منها القطع المصنوعة بمواصفات خاصة طلبها العميل."]],
    en: ["Returns and exchanges", ["You may return or exchange an item within 14 days of receiving it, in its original condition, under Egypt's Consumer Protection Law 181 of 2018.", "Defective or not-as-described items: within 30 days.", "Legal exceptions apply, including pieces made to your own specifications."]],
  },
  shipping: {
    ar: ["الشحن", ["تكلفة الشحن حسب المحافظة وتظهر قبل تأكيد الطلب.", "نتواصل معك لتأكيد الطلب قبل الشحن أو التصنيع.", "القطع المصنوعة حسب الطلب لها مدة تصنيع مكتوبة في صفحة المنتج."]],
    en: ["Shipping", ["Shipping cost depends on your governorate and is shown before you order.", "We contact you to confirm before shipping or production.", "Made-to-order pieces list their production time on the product page."]],
  },
  privacy: {
    ar: ["الخصوصية", ["نجمع اسمك ورقمك وعنوانك لتنفيذ الطلب والتواصل بشأنه فقط.", "نشاركها مع شركة الشحن بالقدر اللازم للتوصيل، وتُخزن لدى مزودي الاستضافة وقاعدة البيانات.", "نحفظ لغتك ووضع العرض في ملفات كوكيز، والسلة في متصفحك."]],
    en: ["Privacy", ["We collect your name, phone and address only to fulfil and discuss your order.", "We share them with the courier as needed for delivery; our hosting and database providers store them.", "Language and theme are kept in cookies, and your cart in your browser."]],
  },
};

export default async function Policy({ params }: { params: Promise<{ page: string }> }) {
  const [{ page }, { lang }] = await Promise.all([params, getPrefs()]);
  if (!Object.hasOwn(pages, page)) notFound();
  const [title, lines] = pages[page][lang];
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-5 py-10 leading-8">
      <h1 className="text-3xl font-extrabold text-heading">{title}</h1>
      {lines.map((l) => <p key={l}>{l}</p>)}
      {site.whatsapp && <a className="link" href={`https://wa.me/${site.whatsapp}`}>WhatsApp</a>}
      {site.email && <p><a className="link" href={`mailto:${site.email}`}>{site.email}</a></p>}
    </div>
  );
}

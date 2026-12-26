/** نصوص الواجهة باللغتين. أي مفتاح ناقص في الإنجليزي يظهر كخطأ TypeScript */
const ar = {
  brand: "حِرَف مصر", categories: "الأقسام", browse: "تصفح الأقسام",
  title: "كل قطعة عليها أثر الإيد اللي عملتها",
  intro: "فخار من الفيوم، تلي من أخميم، ونحاس من خان الخليلي.",
  footer: "حِرَف مصر، شغل إيد من بلدنا", light: "الوضع النهاري", returns: "الاسترجاع", privacy: "الخصوصية", cart: "السلة", add: "أضف للسلة", added: "اتضافت، روح للسلة", emptyCart: "السلة فاضية.", qty: "الكمية", remove: "حذف",
  name: "الاسم", phone: "رقم الموبايل", gov: "اختر المحافظة", address: "العنوان بالتفصيل", notes: "ملاحظات (تغليف القطع القابلة للكسر)",
  subtotal: "المنتجات", shipping: "الشحن", total: "الإجمالي", cod: "الدفع عند الاستلام (الدفع بالبطاقة قريباً)", order: "أكد الطلب", sending: "جاري الإرسال",
  ordered: "طلبك اتسجل. رقم الطلب:", confirmNote: "احتفظ بالرقم. هنتواصل معاك لتأكيد الطلب قبل الشحن.", track: "تتبع الطلب", orderNo: "رقم الطلب",
  rating: "التقييم", comment: "رأيك", send: "إرسال", reviewSent: "وصلنا تقييمك، وهيظهر بعد المراجعة.", reviewFail: "التقييم ماتسجلش. ممكن تكون قيمت القطعة قبل كده.", reviews: "آراء المشترين",
  errors: { INVALID: "راجع البيانات: الموبايل 11 رقم والعنوان 10 حروف على الأقل.", CAPTCHA: "أكمل التحقق وحاول تاني.", NOT_CONFIGURED: "المتجر لسه مش مربوط بقاعدة البيانات.",
    TOO_MANY_PENDING: "عندك 3 طلبات في انتظار التأكيد.", OUT_OF_STOCK: "الكمية المطلوبة مش متاحة.", UNAVAILABLE: "في منتج مابقاش متاح، احذفه من السلة.",
    NO_SHIPPING: "الشحن للمحافظة دي مش متاح حالياً.", NOT_FOUND: "مالقيناش طلب بالبيانات دي.", NOT_ELIGIBLE: "التقييم بعد الاستلام بس.", FAILED: "حصلت مشكلة. حاول تاني." },
  status: { pending_confirmation: "في انتظار التأكيد", confirmed: "اتأكد", crafting: "بيتصنع", shipped: "اتشحن", delivered: "اتسلم", cancelled: "ملغي" }, products: "المنتجات", search: "ابحث عن قطعة", region: "المنطقة",
  availability: "التوفر", ready: "جاهز للشحن", custom: "يصنع حسب الطلب", soldOut: "نفد", min: "أقل سعر", max: "أعلى سعر",
  gift: "مناسب للهدايا", apply: "تطبيق", clear: "مسح الفلاتر", empty: "مفيش قطع بالمواصفات دي. امسح الفلاتر وجرب تاني.",
  egp: "ج.م", lead: "مدة التصنيع", days: "يوم", latest: "أحدث القطع", regions: "تسوق حسب المنطقة",
  variance: "كل قطعة معمولة باليد، فممكن تختلف قليلاً في اللون أو المقاس عن الصورة.", dark: "الوضع الليلي",
};
const en: typeof ar = {
  brand: "Heraf Misr", categories: "Categories", browse: "Browse categories",
  title: "Every piece carries the mark of the hand that made it",
  intro: "Pottery from Fayoum, Tally from Akhmim, brass from Khan el-Khalili.",
  footer: "Heraf Misr, handmade in Egypt", light: "Light mode", returns: "Returns", privacy: "Privacy", cart: "Cart", add: "Add to cart", added: "Added, view cart", emptyCart: "Your cart is empty.", qty: "Quantity", remove: "Remove",
  name: "Name", phone: "Mobile number", gov: "Choose governorate", address: "Full address", notes: "Notes (packaging for fragile pieces)",
  subtotal: "Items", shipping: "Shipping", total: "Total", cod: "Cash on delivery (card payment coming soon)", order: "Place order", sending: "Sending",
  ordered: "Order placed. Order number:", confirmNote: "Keep this number. We will contact you to confirm before shipping.", track: "Track order", orderNo: "Order number",
  rating: "Rating", comment: "Your review", send: "Send", reviewSent: "Thanks. Your review appears after approval.", reviewFail: "Review not saved. You may have reviewed this item already.", reviews: "Buyer reviews",
  errors: { INVALID: "Check your details: 11-digit mobile and a full address.", CAPTCHA: "Complete the check and try again.", NOT_CONFIGURED: "The store is not connected to a database yet.",
    TOO_MANY_PENDING: "You already have 3 orders awaiting confirmation.", OUT_OF_STOCK: "That quantity is not available.", UNAVAILABLE: "An item is no longer available. Remove it.",
    NO_SHIPPING: "No shipping to this governorate yet.", NOT_FOUND: "No order matches these details.", NOT_ELIGIBLE: "You can review after delivery.", FAILED: "Something went wrong. Try again." },
  status: { pending_confirmation: "Awaiting confirmation", confirmed: "Confirmed", crafting: "Being made", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" }, products: "Products", search: "Search pieces", region: "Region",
  availability: "Availability", ready: "Ready to ship", custom: "Made to order", soldOut: "Sold out", min: "Min price", max: "Max price",
  gift: "Gift ready", apply: "Apply", clear: "Clear filters", empty: "No pieces match. Clear the filters and try again.",
  egp: "EGP", lead: "Production time", days: "days", latest: "Latest pieces", regions: "Shop by region",
  variance: "Each piece is handmade, so color or size may differ slightly from the photo.", dark: "Dark mode",
};
export type Lang = "ar" | "en";
export const dict = { ar, en };

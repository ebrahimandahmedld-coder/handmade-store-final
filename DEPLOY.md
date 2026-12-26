# دليل النشر
## Supabase
1. مشروع جديد، ثم في SQL Editor نفذ `supabase/schema.sql` وبعده `supabase/002_catalog.sql`.
2. Authentication > Users: أضف حسابك، ثم `update profiles set role='admin' where id='ID';`
3. أوقف التسجيل العام من إعدادات Auth.
## GitHub و Vercel
1. ارفع المجلد على مستودع GitHub خاص (بدون `.env.local`).
2. في Vercel: Add New > Project، واختر المستودع. الخطة المجانية للاستخدام غير التجاري فقط، فالمتجر يحتاج Pro.
3. أضف متغيرات `.env.example` كلها، و`NEXT_PUBLIC_SITE_URL` بعنوان الموقع (https://...)، ثم Deploy.
4. في Cloudflare Turnstile أنشئ مفاتيح لدومين الموقع.
## قبل الإطلاق
- [ ] طلب تجريبي كامل: يظهر في اللوحة والمخزون ينقص، والإلغاء يرجعه
- [ ] تتبع، ثم تقييم بعد "اتسلم"، ثم نشره
- [ ] إضافة منتج بصورة من اللوحة
- [ ] تعديل أسعار الشحن، وحذف المنتجات التجريبية أو إخفاؤها
- [ ] رقم الواتساب والبريد في `src/lib/site.ts`
- [ ] مراجعة صفحات السياسات مع محامي

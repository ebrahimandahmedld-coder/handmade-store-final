# متجر الحرف اليدوية: المرحلة 1 (قاعدة البيانات)
1. أنشئ مشروع Supabase جديد، وافتح SQL Editor، ونفّذ `supabase/schema.sql` مرة واحدة.
2. أنشئ حسابك من Authentication > Users، ثم نفّذ:
   `update profiles set role='admin' where id = 'ID_الحساب';`
3. عدّل أسعار الشحن في جدول `shipping_rates` (الموجودة أمثلة).
4. الاختبار المحلي (يحتاج PostgreSQL، بمستخدم postgres): `sh tests/run.sh`

## المرحلة 2: المشروع والهوية
`cp .env.example .env.local` ثم املأ القيم، وبعدها `npm install` و `npm run dev` (يحتاج Node.js 20.9 أو أحدث).
صفحة `/login` ولوحة التحكم تضاف في المرحلة 5.

## المرحلة 3
نفّذ `supabase/002_catalog.sql` بعد `schema.sql`.

## المرحلة 4
للحماية من السبام أضف NEXT_PUBLIC_TURNSTILE_SITE_KEY و TURNSTILE_SECRET_KEY (مجاني من Cloudflare).

## المرحلة 5
الدخول من /login بحساب دوره admin. يفضل إيقاف التسجيل العام من إعدادات Supabase Auth.

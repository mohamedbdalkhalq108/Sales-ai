# Sales AI — مساعد التسويق الذكي

لوحة عربية RTL لإدارة التسويق وإنشاء المحتوى باستخدام Google Gemini.

## التقنيات
- Next.js 15 وReact 19 وTypeScript
- Supabase (قاعدة البيانات والمصادقة)
- Google Gemini API عبر مسار خادمي آمن

## التشغيل
1. استخدم Node.js 20 أو أحدث.
2. نفّذ `npm install` ثم `npm run dev`.
3. انسخ `.env.example` إلى `.env.local`.
4. أضف رابط Supabase ومفتاحه العام و `GEMINI_API_KEY` في `.env.local`.

## متغيرات البيئة
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `GEMINI_API_KEY` — مفتاح Gemini، يُقرأ على الخادم فقط ولا يوضع في متغير NEXT_PUBLIC.

## ملاحظة
إنشاء المحتوى عبر Gemini يعمل من المسار `/api/generate-content`. ربط الحسابات والنشر والجدولة الفعلية عبر Meta وTikTok ما زال يحتاج إعداد التطبيقات الرسمية والصلاحيات وخدمة جدولة خادمية.

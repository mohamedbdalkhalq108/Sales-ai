import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  // Next.js only exposes browser environment variables prefixed with NEXT_PUBLIC_.
  // next.config.ts maps the server-side build secrets to these public values.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "إعداد Supabase غير مكتمل. أضف SUPABASE_URL و SUPABASE_PUBLISHABLE_KEY إلى أسرار بيئة البناء ثم أعد تشغيل التطبيق."
    );
  }

  return createBrowserClient(url, key);
}

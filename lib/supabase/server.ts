import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const store = await cookies();
  // Keep the same variable names in Google AI Studio and server deployments.
  // The publishable key is safe for client use; never use a service-role key here.
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "إعداد Supabase غير مكتمل. أضف SUPABASE_URL و SUPABASE_PUBLISHABLE_KEY إلى متغيرات البيئة."
    );
  }

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) =>
            store.set(name, value, options)
          );
        } catch {
          // Server Components cannot always write cookies; middleware/actions can.
        }
      },
    },
  });
}

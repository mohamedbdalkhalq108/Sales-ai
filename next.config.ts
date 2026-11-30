import type { NextConfig } from "next";

const config: NextConfig = {
  // Only the Supabase project URL and publishable key are exposed to the browser.
  // Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in the build environment.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
  },
};

export default config;

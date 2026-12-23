import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env.js";

// Public client strictly obeys RLS (SELECT public catalog, INSERT leads)
export const supabasePublic: SupabaseClient = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_PUBLISHABLE_KEY,
  {
    auth: { persistSession: false, autoRefreshToken: false },
  }
);

let adminClient: SupabaseClient | null = null;

// Admin client (server-side ONLY) for Admin CMS mutations & Lead exports
export function getSupabaseAdmin(): SupabaseClient {
  if (!env.SUPABASE_SECRET_KEY) {
    const err = new Error(
      "SUPABASE_SECRET_KEY chưa được cấu hình trong apps/api/.env. Hãy dán Secret Key từ Supabase Dashboard -> Project Settings -> API Keys để bật ghi Admin CMS và xuất danh sách Leads."
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = "ADMIN_SECRET_NOT_CONFIGURED";
    throw err;
  }
  if (!adminClient) {
    adminClient = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return adminClient;
}


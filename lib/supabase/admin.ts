import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getEnv, supabaseUrl } from "@/lib/supabase/config";

export function createAdminSupabaseClient() {
  return createClient(supabaseUrl, getEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

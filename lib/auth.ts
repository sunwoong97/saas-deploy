import "server-only";
import { type User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export function createDevelopmentUser(): User {
  return {
    id: "test-user-id",
    email: "lee.seojun@example.com",
    app_metadata: {},
    user_metadata: {
      display_name: "이서준",
    },
    aud: "authenticated",
    created_at: new Date().toISOString(),
  } as User;
}

"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const authSchema = z.object({
  mode: z.enum(["login", "signup"]),
  email: z.email("올바른 이메일 주소를 입력해 주세요.").trim(),
  password: z.string().min(8, "비밀번호는 8자 이상이어야 합니다.").trim(),
  name: z.preprocess(
    (value) => (value == null ? undefined : value),
    z.string().trim().optional(),
  ),
});

export type AuthFormState = {
  mode: "login" | "signup";
  message?: string;
  success?: boolean;
  errors?: {
    email?: string[];
    password?: string[];
    name?: string[];
  };
};

function getOriginFromHeaders(headerStore: Headers) {
  const origin = headerStore.get("origin");
  if (origin) {
    return origin;
  }

  const forwardedHost = headerStore.get("x-forwarded-host");
  const host = forwardedHost ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";

  if (!host) {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost:3000";
  }

  return `${proto}://${host}`;
}

export async function submitAuthForm(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const validatedFields = authSchema.safeParse({
    mode: formData.get("mode"),
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
  });

  if (!validatedFields.success) {
    const submittedMode =
      formData.get("mode") === "signup" ? "signup" : "login";

    return {
      mode: submittedMode,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "입력값을 다시 확인해 주세요.",
    };
  }

  const { mode, email, password, name } = validatedFields.data;
  const supabase = await createServerSupabaseClient();

  if (mode === "login") {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        mode,
        message: "이메일 또는 비밀번호를 다시 확인해 주세요.",
      };
    }

    redirect("/dashboard");
  }

  const headerStore = await headers();
  const origin = getOriginFromHeaders(headerStore);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: name?.trim() || email.split("@")[0],
      },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return {
      mode,
      message: error.message.includes("already registered")
        ? "이미 가입한 이메일입니다. 로그인으로 진행해 주세요."
        : "회원가입 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  if (data.session) {
    redirect("/dashboard");
  }

  return {
    mode,
    success: true,
    message:
      "가입 확인 메일을 보냈습니다. 메일의 링크를 눌러 인증을 완료해 주세요.",
  };
}

async function startOAuthSignIn(provider: "google" | "apple") {
  const supabase = await createServerSupabaseClient();
  const origin = getOriginFromHeaders(await headers());

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });

  if (error || !data.url) {
    redirect("/auth?error=oauth");
  }

  redirect(data.url);
}

export async function signInWithGoogle() {
  await startOAuthSignIn("google");
}

export async function signInWithApple() {
  await startOAuthSignIn("apple");
}

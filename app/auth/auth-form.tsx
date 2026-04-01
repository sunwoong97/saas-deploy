"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  signInWithApple,
  signInWithGoogle,
  submitAuthForm,
  type AuthFormState,
} from "@/app/auth/actions";

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="m3 3 18 18"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <path
        d="M10.6 6.3A11.2 11.2 0 0 1 12 6c6.5 0 10 6 10 6a17.1 17.1 0 0 1-4 4.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path
        d="M6 6.7C3.6 8.3 2 12 2 12s3.5 6 10 6a10.9 10.9 0 0 0 5.1-1.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path
        d="M9.9 9.9A3 3 0 0 0 14.1 14.1"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path
        d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5a4.7 4.7 0 0 1-2 3.1v2.6h3.2c1.9-1.8 3.1-4.4 3.1-7.5Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.6c-.9.6-2 .9-3.5.9-2.7 0-5-1.8-5.8-4.3H2.8v2.7A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.2 13.6A6 6 0 0 1 5.9 12c0-.6.1-1.1.3-1.6V7.7H2.8A10 10 0 0 0 2 12c0 1.6.4 3.2 1.2 4.5l3-2.9Z"
        fill="#FBBC04"
      />
      <path
        d="M12 6.1c1.5 0 2.9.5 3.9 1.5l2.9-2.9A9.8 9.8 0 0 0 12 2 10 10 0 0 0 2.8 7.7l3.4 2.7C7 7.9 9.3 6.1 12 6.1Z"
        fill="#EA4335"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M15.2 3.5c0 1-.4 2-1 2.7-.7.8-1.8 1.4-2.8 1.3-.1-1 .3-2 1-2.8.7-.8 1.9-1.3 2.8-1.2ZM18.6 16.9c-.5 1.1-.8 1.5-1.4 2.5-.8 1.1-1.9 2.4-3.2 2.4-1.1 0-1.4-.7-2.8-.7s-1.8.7-2.8.7c-1.3 0-2.3-1.2-3.1-2.3-2.3-3.3-2.6-7.2-1.1-9.4 1-1.5 2.5-2.4 3.9-2.4 1.1 0 2.1.8 3.1.8 1 0 1.7-.8 3-.8 1.3 0 2.7.7 3.7 2-.9.5-1.7 1.5-1.7 3 0 1.8 1.4 2.7 2.4 3.1Z" />
    </svg>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;

  return <p className="px-1 text-sm text-[var(--color-error)]">{errors[0]}</p>;
}

const initialState: AuthFormState = {
  mode: "login",
};

export function AuthForm({
  initialMode,
  initialMessage,
}: {
  initialMode: "login" | "signup";
  initialMessage?: string;
}) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    submitAuthForm,
    {
      ...initialState,
      mode: initialMode,
      message: initialMessage,
    },
  );

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-12 flex justify-center md:hidden">
        <span className="font-headline text-2xl font-extrabold tracking-tight text-[var(--color-primary)]">
          Editorial Cloud
        </span>
      </div>

      <header className="mb-10 text-center md:text-left">
        <h1 className="mb-2 font-headline text-3xl font-bold text-[var(--color-on-surface)]">
          반갑습니다
        </h1>
        <p className="text-[var(--color-on-surface-variant)]">
          Editorial Cloud 계정으로 로그인하거나 가입하세요.
        </p>
      </header>

      <div className="mb-8 flex rounded-[18px] bg-[var(--color-surface-container)] p-1">
        <button
          className={`flex-1 rounded-[14px] py-2.5 text-sm font-semibold transition-all ${
            mode === "login"
              ? "bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] shadow-sm"
              : "text-[var(--color-on-surface-variant)]"
          }`}
          onClick={() => setMode("login")}
          type="button"
        >
          로그인
        </button>
        <button
          className={`flex-1 rounded-[14px] py-2.5 text-sm font-semibold transition-all ${
            mode === "signup"
              ? "bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] shadow-sm"
              : "text-[var(--color-on-surface-variant)]"
          }`}
          onClick={() => setMode("signup")}
          type="button"
        >
          회원가입
        </button>
      </div>

      <form action={formAction} className="space-y-6">
        <input name="mode" type="hidden" value={mode} />

        {mode === "signup" ? (
          <div className="space-y-2">
            <label
              className="block pl-1 text-sm font-semibold text-[var(--color-on-surface)]"
              htmlFor="name"
            >
              이름
            </label>
            <input
              className="auth-input"
              defaultValue=""
              id="name"
              name="name"
              placeholder="이름 또는 팀 이름"
              type="text"
            />
            <FieldError errors={state?.errors?.name} />
          </div>
        ) : null}

        <div className="space-y-2">
          <label
            className="block pl-1 text-sm font-semibold text-[var(--color-on-surface)]"
            htmlFor="email"
          >
            이메일 주소
          </label>
          <input
            autoComplete="email"
            className="auth-input"
            defaultValue=""
            id="email"
            name="email"
            placeholder="example@editorial.cloud"
            type="email"
          />
          <FieldError errors={state?.errors?.email} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between pl-1">
            <label
              className="block text-sm font-semibold text-[var(--color-on-surface)]"
              htmlFor="password"
            >
              비밀번호
            </label>
            {mode === "login" ? (
              <span className="text-xs font-medium text-[var(--color-primary)]">
                비밀번호를 잊으셨나요?
              </span>
            ) : null}
          </div>

          <div className="relative">
            <input
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              className="auth-input pr-12"
              defaultValue=""
              id="password"
              name="password"
              placeholder="8자 이상 입력해 주세요"
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-outline-variant)] transition-colors hover:text-[var(--color-on-surface-variant)]"
              onClick={() => setShowPassword((value) => !value)}
              type="button"
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>
          <FieldError errors={state?.errors?.password} />
        </div>

        {mode === "login" ? (
          <div className="flex items-center gap-2 pl-1">
            <input
              className="size-4 rounded border border-[var(--color-outline-variant)] accent-[var(--color-primary)]"
              id="remember"
              name="remember"
              type="checkbox"
            />
            <label
              className="text-sm text-[var(--color-on-surface-variant)]"
              htmlFor="remember"
            >
              로그인 상태 유지
            </label>
          </div>
        ) : null}

        {state?.message ? (
          <div
            className={`rounded-2xl border px-4 py-3 text-sm ${
              state.success
                ? "border-[color:color-mix(in_srgb,var(--color-primary)_22%,white)] bg-[color:color-mix(in_srgb,var(--color-primary)_9%,white)] text-[var(--color-primary)]"
                : "border-[color:color-mix(in_srgb,var(--color-error)_22%,white)] bg-[color:color-mix(in_srgb,var(--color-error)_8%,white)] text-[var(--color-error)]"
            }`}
          >
            {state.message}
          </div>
        ) : null}

        <button
          className="w-full rounded-[18px] bg-[linear-gradient(90deg,var(--color-primary)_0%,var(--color-primary-container)_100%)] py-4 font-semibold text-white shadow-[0_18px_40px_rgba(0,67,200,0.18)] transition-all hover:shadow-[0_20px_44px_rgba(0,67,200,0.24)] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={pending}
          type="submit"
        >
          {pending
            ? "처리 중..."
            : mode === "login"
              ? "로그인"
              : "회원가입"}
        </button>
      </form>

      <div className="relative my-10">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[color:color-mix(in_srgb,var(--color-outline-variant)_30%,transparent)]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-[var(--color-surface-container-lowest)] px-4 font-medium text-[var(--color-outline)]">
            또는 소셜 계정으로 계속하기
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <form>
          <button className="social-button" formAction={signInWithGoogle}>
            <GoogleIcon />
            <span>Google</span>
          </button>
        </form>
        <form>
          <button className="social-button" formAction={signInWithApple}>
            <AppleIcon />
            <span>Apple</span>
          </button>
        </form>
      </div>

      <div className="mt-12 text-center">
        <p className="text-xs leading-loose text-[var(--color-outline)]">
          로그인함으로써 귀하는 Editorial Cloud의 <br />
          <Link className="underline hover:text-[var(--color-on-surface)]" href="/terms">
            이용약관
          </Link>{" "}
          및{" "}
          <Link
            className="underline hover:text-[var(--color-on-surface)]"
            href="/privacy"
          >
            개인정보처리방침
          </Link>
          에 동의하게 됩니다.
        </p>
      </div>
    </div>
  );
}

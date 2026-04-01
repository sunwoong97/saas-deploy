import { redirect } from "next/navigation";
import { AuthForm } from "@/app/auth/auth-form";
import { getCurrentUser } from "@/lib/auth";

const heroImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCmABmf4_384O1NlAtFDSDdIP-ysiH-BdiIdFkkw5GBN-wfcM_bgGqfHOsI-oWhmgWkWohF3-O75Qz4C9CPd9l2MxvDHMFXuodogwkL_PRZcsaSQKw-GIvdpz7k9eSFLO-cwSIoIXlEhJsZ7pmv0bJ0moEQHvHFjr-EYoACY_GM2_Z364PvYarzcycS7a14EQsJmmHZ-2RXxj5P7hE-LNbbb4tSwoYCEY5N8u1BkJt2swD80C219hB-r2fo5fYWkVtRaKEqqKPTRZM";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const initialMode = params.mode === "signup" ? "signup" : "login";
  const initialMessage =
    params.error === "oauth"
      ? "소셜 로그인 연결 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요."
      : undefined;

  return (
    <div className="flex h-full min-h-[calc(100vh-72px)] flex-col bg-[var(--color-surface)] md:flex-row">
      <section className="auth-hero hidden md:flex md:w-1/2 lg:w-3/5">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay"
          style={{ backgroundImage: `url(${heroImage})` }}
        />

        <div className="relative z-10 max-w-lg">
          <div className="mb-8">
            <span className="font-headline text-4xl font-extrabold tracking-tight text-white">
              Editorial Cloud
            </span>
          </div>

          <h2 className="mb-6 font-headline text-5xl leading-tight font-bold text-white">
            지식 자산을 위한
            <br />
            가장 우아한 작업 공간
          </h2>

          <p className="mb-12 text-lg leading-relaxed text-white/80">
            아이디어, 초안, 첨부 파일, 리뷰 흐름을 한 곳에 모아 더 오래 남는 문서 작업 환경을 만듭니다.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card rounded-[22px] border border-white/20 p-6">
              <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-white text-[var(--color-primary)]">
                <svg
                  aria-hidden="true"
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 3a5 5 0 0 0-5 5v2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1V8a5 5 0 0 0-5-5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M9 10V8a3 3 0 1 1 6 0v2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-[var(--color-on-surface)]">
                강력한 보안
              </h3>
              <p className="mt-1 text-sm text-[var(--color-on-surface-variant)]">
                클라우드 백업과 보호 흐름으로 안전하게 작업을 지켜줍니다.
              </p>
            </div>

            <div className="glass-card rounded-[22px] border border-white/20 p-6">
              <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-white text-[var(--color-primary)]">
                <svg
                  aria-hidden="true"
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M21 12a9 9 0 1 1-2.64-6.36"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M21 4v5h-5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-[var(--color-on-surface)]">
                실시간 동기화
              </h3>
              <p className="mt-1 text-sm text-[var(--color-on-surface-variant)]">
                모든 기기에서 끊김 없는 작업 경험을 제공합니다.
              </p>
            </div>
          </div>
        </div>

        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-[var(--color-primary-container)] opacity-50 blur-[120px]" />
      </section>

      <section className="flex flex-1 items-center bg-[var(--color-surface-container-lowest)] px-8 py-12 md:px-16 lg:px-24">
        <AuthForm initialMessage={initialMessage} initialMode={initialMode} />
      </section>
    </div>
  );
}

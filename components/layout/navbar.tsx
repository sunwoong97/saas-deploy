import Link from "next/link";
import { signOutAction } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";

export default async function Navbar() {
  const user = await getCurrentUser();
  const primaryHref = user ? "/dashboard" : "/auth";
  const primaryLabel = user ? "대시보드로 이동" : "무료로 시작하기";

  return (
    <nav className="fixed inset-x-0 top-0 z-50 h-[72px] border-b border-black/5 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-8">
        <Link
          className="font-headline text-xl font-bold tracking-[-0.04em] text-[#1b4fd6]"
          href="/"
        >
          Editorial Cloud
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          <Link
            className="border-b-2 border-[#2563eb] font-headline text-sm font-bold tracking-tight text-[#1b4fd6]"
            href="/#features"
          >
            기능
          </Link>
          <Link
            className="font-headline text-sm font-medium tracking-tight text-slate-600 transition-colors hover:text-[#2563eb]"
            href="/#pricing"
          >
            가격
          </Link>
          <a
            className="font-headline text-sm font-medium tracking-tight text-slate-600 transition-colors hover:text-[#2563eb]"
            href="mailto:support@editorial.cloud"
          >
            문의
          </a>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                className="px-4 py-2 text-sm font-medium text-slate-600 transition-opacity hover:opacity-80"
                href="/dashboard"
              >
                내 서재
              </Link>
              <form action={signOutAction}>
                <button
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
                  type="submit"
                >
                  로그아웃
                </button>
              </form>
            </>
          ) : (
            <Link
              className="px-4 py-2 text-sm font-medium text-slate-600 transition-opacity hover:opacity-80"
              href="/auth"
            >
              로그인
            </Link>
          )}
          <Link className="landing-primary-button px-6 py-2.5 text-sm" href={primaryHref}>
            {primaryLabel}
          </Link>
        </div>
      </div>
    </nav>
  );
}

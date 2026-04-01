import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-100 bg-white py-12">
      <div className="mx-auto flex flex-col items-center gap-6 px-4">
        <div className="font-headline text-2xl font-black tracking-[-0.05em] text-slate-400">
          Editorial Cloud
        </div>
        <div className="flex gap-8">
          <Link className="landing-footer-link" href="/terms">
            이용약관
          </Link>
          <Link className="landing-footer-link" href="/privacy">
            개인정보처리방침
          </Link>
          <a className="landing-footer-link" href="mailto:support@editorial.cloud">
            고객지원
          </a>
        </div>
        <p className="text-xs tracking-wide text-slate-400">
          © {new Date().getFullYear()} Editorial Cloud. 모든 권리 보유.
        </p>
      </div>
    </footer>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
        Privacy
      </p>
      <h1 className="mt-4 font-headline text-4xl font-extrabold text-[var(--color-on-surface)]">
        개인정보처리방침
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-7 text-[var(--color-on-surface-variant)]">
        <p>
          Editorial Cloud는 계정 생성, 결제 처리, 워크스페이스 운영에 필요한 최소한의
          개인정보만 수집합니다. 인증과 결제는 각각 Supabase, Toss Payments 연동을 통해
          처리됩니다.
        </p>
        <p>
          수집된 정보는 로그인 유지, 구독 상태 확인, 고객 지원 응대에 사용되며, 관련 법령
          또는 정당한 요청이 없는 한 제3자에게 임의 제공하지 않습니다.
        </p>
        <p>
          개인정보 관련 문의는 support@editorial.cloud 로 접수할 수 있으며, 요청에 따라
          열람, 정정, 삭제 절차를 안내합니다.
        </p>
      </div>
    </main>
  );
}

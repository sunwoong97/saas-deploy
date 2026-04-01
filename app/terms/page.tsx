export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
        Terms
      </p>
      <h1 className="mt-4 font-headline text-4xl font-extrabold text-[var(--color-on-surface)]">
        이용약관
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-7 text-[var(--color-on-surface-variant)]">
        <p>
          Editorial Cloud는 문서와 노트를 클라우드에서 관리할 수 있는 워크스페이스
          서비스입니다. 사용자는 계정 및 워크스페이스 정보를 정확하게 유지해야 합니다.
        </p>
        <p>
          유료 플랜은 월 단위로 청구되며, 구독 취소 시 현재 결제 기간이 끝날 때까지
          권한이 유지됩니다. 남용, 불법 사용, 서비스 운영을 방해하는 행위는 제한될 수
          있습니다.
        </p>
        <p>
          문의가 필요한 경우 support@editorial.cloud 로 연락해 주세요. 본 약관은 서비스
          운영에 따라 업데이트될 수 있습니다.
        </p>
      </div>
    </main>
  );
}

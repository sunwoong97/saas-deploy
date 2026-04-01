export type PlanCode = "free" | "pro" | "enterprise";

export type PlanDefinition = {
  code: PlanCode;
  name: string;
  badgeLabel: string;
  price: number;
  priceLabel: string;
  cadence: string;
  paymentOrderName: string;
  description: string;
  features: string[];
};

export const PLAN_DEFINITIONS: Record<PlanCode, PlanDefinition> = {
  free: {
    code: "free",
    name: "Starter",
    badgeLabel: "Starter 플랜",
    price: 0,
    priceLabel: "무료",
    cadence: "/ 월",
    paymentOrderName: "Editorial Cloud Starter",
    description: "기본 문서 정리와 초안 관리를 위한 시작 플랜입니다.",
    features: ["로컬 초안 저장", "기본 편집 도구", "기기 2대 동기화"],
  },
  pro: {
    code: "pro",
    name: "Pro",
    badgeLabel: "Pro 플랜",
    price: 2900,
    priceLabel: "₩2,900",
    cadence: "/ 월",
    paymentOrderName: "Editorial Cloud Pro",
    description:
      "결제 완료 직후 노트 조회, 생성, 수정, 삭제 권한이 즉시 열리는 메인 플랜입니다.",
    features: [
      "노트 조회, 생성, 수정, 삭제",
      "모든 기기 동기화",
      "AI 요약 및 추천",
      "10GB 클라우드 저장소",
    ],
  },
  enterprise: {
    code: "enterprise",
    name: "Enterprise",
    badgeLabel: "Enterprise 플랜",
    price: 50000,
    priceLabel: "₩50,000",
    cadence: "/ 사용자",
    paymentOrderName: "Editorial Cloud Enterprise",
    description: "보안, 권한, 운영 관리가 중요한 조직을 위한 플랜입니다.",
    features: ["실시간 공동 편집", "SSO 및 세분화 권한", "감사 로그", "전용 지원"],
  },
};

export function isPlanCode(value: string): value is PlanCode {
  return value === "free" || value === "pro" || value === "enterprise";
}

export function resolvePlanDefinition(planCode?: string | null) {
  if (planCode && isPlanCode(planCode)) {
    return PLAN_DEFINITIONS[planCode];
  }

  return PLAN_DEFINITIONS.pro;
}

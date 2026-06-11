/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReportData, PerformanceRow, VolumeRow, MsRow, UnitPriceRow, LeverItem, LongTermTask, ProfitRow, OrderStatus, MetricEvaluation, MarketOutlookRow, StrategySet } from "../types";

export const BRANCH_LIST = [
  { id: "bucheon", name: "부천", isManager: false },
  { id: "gangseo", name: "강서", isManager: false },
  { id: "incheon", name: "인천", isManager: false },
  { id: "seoincheon", name: "서인천", isManager: false },
  { id: "songdo", name: "송도", isManager: false },
  { id: "seouseoul", name: "서서울", isManager: false },
  { id: "dongseoul", name: "동서울", isManager: false },
  { id: "namyangju", name: "남양주", isManager: false },
  { id: "dongducheon", name: "동두천", isManager: false },
  { id: "chuncheon", name: "춘천", isManager: false },
  { id: "suji", name: "수지", isManager: false },
  { id: "gwangju", name: "광주", isManager: false },
  { id: "ansan", name: "안산", isManager: false },
  { id: "suwon", name: "수원", isManager: false },
  { id: "jigu", name: "지구", isManager: false },
  { id: "pyeongtaek", name: "평택", isManager: false },
  { id: "cheonan", name: "천안", isManager: false },
  { id: "sejong", name: "세종", isManager: false },
  { id: "dangjin", name: "당진", isManager: false },
  { id: "gunsan", name: "군산", isManager: false },
  { id: "kgwangju", name: "k광주", isManager: false },
  { id: "naju", name: "나주", isManager: false },
  { id: "gimhae", name: "김해", isManager: false },
  { id: "admin", name: "사업관리팀", isManager: true }
];

export const LOGIN_CODES: Record<string, string> = {
  admin: "admin123",
  bucheon: "office123",
  gangseo: "office123",
  incheon: "office123",
  seoincheon: "office123",
  songdo: "office123",
  seouseoul: "office123",
  dongseoul: "office123",
  namyangju: "office123",
  dongducheon: "office123",
  chuncheon: "office123",
  suji: "office123",
  gwangju: "office123",
  ansan: "office123",
  suwon: "office123",
  jigu: "office123",
  pyeongtaek: "office123",
  cheonan: "office123",
  sejong: "office123",
  dangjin: "office123",
  gunsan: "office123",
  kgwangju: "office123",
  naju: "office123",
  gimhae: "office123",
};

// 헬퍼: 안전한 나눗셈 (분모가 0일 때의 예외 처리)
export const safeDivide = (numerator: number, denominator: number, precision: number = 1): number => {
  if (!denominator || denominator === 0) return 0;
  return Math.round((numerator / denominator) * 100 * Math.pow(10, precision)) / Math.pow(10, precision); // 백분율화
};

export const safeDivideRaw = (numerator: number, denominator: number): number => {
  if (!denominator || denominator === 0) return 0;
  return numerator / denominator;
};

// 기초 템플릿 생성기
export const createDefaultReport = (branchId: string, branchName: string, year: number = 2026, month: number = 6): ReportData => {
  // 고유 시드값을 주기 위한 숫자로 간단한 변주 생성
  const seed = (branchId.charCodeAt(0) + branchId.charCodeAt(branchId.length - 1)) % 10;
  
  // 1. 주요 실적 및 목표 테이블
  // 구분: 출하(대기업, 개인단종, 관수), 원가관리(공헌이익률, 고정비, 영업이익액), M/S(대기업, 개인단종, 관수)
  const performanceTable: PerformanceRow[] = [
    {
      category: "출하-대기업",
      prevYearMonth: 450 + seed * 10,
      prevMonth: 420 + seed * 5,
      businessPlan: 500 + seed * 15,
      monthGoal: 480 + seed * 8,
      actualRate: 92.5,
      forecastNextMonthPrevYear: 460 + seed * 10,
      forecastNextMonthPlan: 510 + seed * 15,
      forecastNextMonthGoal: 490 + seed * 8,
      forecastNextMonthRate: 0, // 입력필요 (사용자가 입력하는 당월 6월예상실적%)
      targetFuturePrevYear: 470 + seed * 10,
      targetFuturePlan: 520 + seed * 15,
      targetFutureGoalRate: 0 // 입력필요 (사용자가 입력하는 익월 7월목표%)
    },
    {
      category: "출하-개인단종",
      prevYearMonth: 280 + seed * 5,
      prevMonth: 290 + seed * 3,
      businessPlan: 300 + seed * 10,
      monthGoal: 310 + seed * 5,
      actualRate: 98.2,
      forecastNextMonthPrevYear: 295 + seed * 5,
      forecastNextMonthPlan: 310 + seed * 10,
      forecastNextMonthGoal: 320 + seed * 5,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 300 + seed * 5,
      targetFuturePlan: 315 + seed * 10,
      targetFutureGoalRate: 0 // 입력필요
    },
    {
      category: "출하-관수",
      prevYearMonth: 150 + seed * 2,
      prevMonth: 130 + seed * 4,
      businessPlan: 180 + seed * 5,
      monthGoal: 160 + seed * 3,
      actualRate: 85.6,
      forecastNextMonthPrevYear: 155 + seed * 2,
      forecastNextMonthPlan: 185 + seed * 5,
      forecastNextMonthGoal: 170 + seed * 3,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 160 + seed * 2,
      targetFuturePlan: 190 + seed * 5,
      targetFutureGoalRate: 0 // 입력필요
    },
    {
      category: "원가관리-공헌이익률",
      prevYearMonth: 32.5 + seed * 0.2,
      prevMonth: 34.0 + seed * 0.1,
      businessPlan: 35.0,
      monthGoal: 34.5,
      actualRate: 99.1,
      forecastNextMonthPrevYear: 33.0 + seed * 0.2,
      forecastNextMonthPlan: 35.0,
      forecastNextMonthGoal: 34.8,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 33.5 + seed * 0.2,
      targetFuturePlan: 35.2,
      targetFutureGoalRate: 0 // 입력필요
    },
    {
      category: "원가관리-고정비",
      prevYearMonth: 120 + seed,
      prevMonth: 115 + seed,
      businessPlan: 110,
      monthGoal: 112,
      actualRate: 102.3, // 고정비는 타겟 대비 적게쓰면 좋음
      forecastNextMonthPrevYear: 118 + seed,
      forecastNextMonthPlan: 110,
      forecastNextMonthGoal: 112,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 117 + seed,
      targetFuturePlan: 110,
      targetFutureGoalRate: 0 // 입력필요
    },
    {
      category: "원가관리-영업이익액",
      prevYearMonth: 45 + seed * 2,
      prevMonth: 50 + seed * 1,
      businessPlan: 55 + seed * 2,
      monthGoal: 53 + seed * 1,
      actualRate: 94.3,
      forecastNextMonthPrevYear: 48 + seed * 2,
      forecastNextMonthPlan: 56 + seed * 2,
      forecastNextMonthGoal: 54 + seed * 1,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 50 + seed * 2,
      targetFuturePlan: 58 + seed * 2,
      targetFutureGoalRate: 0 // 입력필요
    },
    {
      category: "M/S-대기업",
      prevYearMonth: 18.5 + seed * 0.2,
      prevMonth: 19.2 + seed * 0.1,
      businessPlan: 20.0,
      monthGoal: 19.8,
      actualRate: 97.5,
      forecastNextMonthPrevYear: 18.8 + seed * 0.2,
      forecastNextMonthPlan: 20.0,
      forecastNextMonthGoal: 19.9,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 19.0 + seed * 0.2,
      targetFuturePlan: 20.5,
      targetFutureGoalRate: 0 // 입력필요
    },
    {
      category: "M/S-개인단종",
      prevYearMonth: 14.2 + seed * 0.1,
      prevMonth: 15.0 + seed * 0.2,
      businessPlan: 16.0,
      monthGoal: 15.5,
      actualRate: 96.8,
      forecastNextMonthPrevYear: 14.5 + seed * 0.1,
      forecastNextMonthPlan: 16.0,
      forecastNextMonthGoal: 15.8,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 14.8 + seed * 0.1,
      targetFuturePlan: 16.2,
      targetFutureGoalRate: 0 // 입력필요
    },
    {
      category: "M/S-관수",
      prevYearMonth: 22.1 + seed * 0.3,
      prevMonth: 21.5 + seed * 0.2,
      businessPlan: 23.0,
      monthGoal: 22.5,
      actualRate: 98.7,
      forecastNextMonthPrevYear: 22.3 + seed * 0.3,
      forecastNextMonthPlan: 23.0,
      forecastNextMonthGoal: 22.8,
      forecastNextMonthRate: 0, // 입력필요
      targetFuturePrevYear: 22.5 + seed * 0.3,
      targetFuturePlan: 23.5,
      targetFutureGoalRate: 0 // 입력필요
    }
  ];

  // 2. 물동량 테이블 (소계, 대기업, 개인단종, 관수)
  // 전월, 당월(입력필요, 단 소계는 자동계산), 전월비, 익월(입력필요), 당월비
  const volumeTable: VolumeRow[] = [
    { segment: "소계", prevMonth: 840 + seed * 12, currMonth: 0, prevMonthDiff: 0, nextMonth: 0, currMonthDiff: 0 },
    { segment: "대기업", prevMonth: 420 + seed * 5, currMonth: 0, prevMonthDiff: 0, nextMonth: 0, currMonthDiff: 0 },
    { segment: "개인단종", prevMonth: 290 + seed * 3, currMonth: 0, prevMonthDiff: 0, nextMonth: 0, currMonthDiff: 0 },
    { segment: "관수", prevMonth: 130 + seed * 4, currMonth: 0, prevMonthDiff: 0, nextMonth: 0, currMonthDiff: 0 }
  ];

  // 3. M/S 현황
  const msTable: MsRow[] = [
    { segment: "전체", cum2025: 17.5 + seed * 0.1, cum2026: 18.2 + seed * 0.1, highest: 19.5, lowest: 16.1, forecastNextMonth: 0, targetFuture: 0 },
    { segment: "대기업", cum2025: 18.5 + seed * 0.2, cum2026: 19.2 + seed * 0.1, highest: 20.8, lowest: 17.2, forecastNextMonth: 0, targetFuture: 0 },
    { segment: "개인단종", cum2025: 14.2 + seed * 0.1, cum2026: 15.0 + seed * 0.2, highest: 16.5, lowest: 13.0, forecastNextMonth: 0, targetFuture: 0 },
    { segment: "관수", cum2025: 22.1 + seed * 0.3, cum2026: 21.5 + seed * 0.2, highest: 24.0, lowest: 20.0, forecastNextMonth: 0, targetFuture: 0 }
  ];

  // 4. 영업이익 (관리손익 기준)
  const profitInfo: ProfitRow = {
    marginCum2025: 5.2 + seed * 0.1,
    marginCum2026: 5.8 + seed * 0.1,
    marginPrevMonth: 6.1 + seed * 0.1,
    jeoksu: 4200 + seed * 100,
    salt: 320 + seed * 10
  };

  // 5. 군별 단가 현황 (원/㎡)
  const unitPriceTable: UnitPriceRow[] = [
    { segment: "평균", cum2025: 12500 + seed * 50, cum2026: 12800 + seed * 40, prevMonth: 12900 + seed * 30, forecastNextMonth: 0, targetFuture: 0 },
    { segment: "대기업", cum2025: 11800 + seed * 60, cum2026: 12100 + seed * 50, prevMonth: 12200 + seed * 40, forecastNextMonth: 0, targetFuture: 0 },
    { segment: "개인단종", cum2025: 13500 + seed * 40, cum2026: 13800 + seed * 30, prevMonth: 13900 + seed * 20, forecastNextMonth: 0, targetFuture: 0 },
    { segment: "관수", cum2025: 12900 + seed * 50, cum2026: 13200 + seed * 40, prevMonth: 13350 + seed * 30, forecastNextMonth: 0, targetFuture: 0 }
  ];

  // 6. 개인/단종 수주 및 출하 현황
  const orderStatus: OrderStatus = {
    orderCount: 45 + seed,
    designTeam: "3명",
    orderBacklog: 820 + seed * 20,
    prevMonthPerformance: 280 + seed * 10,
    annualGoal: 3200,
    progressRate: 41.2
  };

  // 7. 실적 및 평가 (달성률과 평가)
  const evaluations: MetricEvaluation[] = [
    { metric: "M/S", prevMonthActual: 97.4, evaluationGrade: seed >= 7 ? "S" : seed >= 4 ? "A" : "B" },
    { metric: "공헌이익률", prevMonthActual: 99.1, evaluationGrade: seed >= 6 ? "S" : seed >= 3 ? "A" : "B" },
    { metric: "고정비", prevMonthActual: 102.3, evaluationGrade: seed >= 5 ? "B" : "C" }
  ];

  // 섹션 2: 전월 Lever pool (5월) - 기본 캐리 오버용 더미
  const prevMonthLeverPool: LeverItem[] = [
    {
      id: 1,
      subCategory: "단가 인상",
      content: "개 개인단종 시판 대리점 m²당 300원 단가 인상 반영 완료",
      goal: "공헌이익 +300만원",
      status: "완료",
      result: "시판 대리점 90% 이상 인상안 수용, 수익성 향상 기여",
      effectShipment: "물량 변화 미미",
      effectMs: "-0.1%",
      effectProfit: "+290만원",
      difficulty: "상",
      grade: "A"
    },
    {
      id: 2,
      subCategory: "신규수요처 확보",
      content: "관수 관공서 신축 현장 및 건설사 특판 집중 공략",
      goal: "수주 3건 확보",
      status: "진행중",
      result: "충청권 관수 현장 2건 신규 수주 성공",
      effectShipment: "+120톤 출하",
      effectMs: "+0.3%",
      effectProfit: "+150만원",
      difficulty: "중",
      grade: "B"
    }
  ];

  // 섹션 3: 당월 Lever pool (6월) [입력 필요 영역 포함]
  const currMonthLeverPool: LeverItem[] = [
    {
      id: 1,
      subCategory: "비용 절감",
      content: "공장 설비 일시 가동 정지 스케줄 최적화를 통한 전력비 절감",
      goal: "고정비 -200만원 절감",
      status: "진행중",
      result: "", // 빈칸 입력 필요
      effectShipment: "영향 없음",
      effectMs: "영향 없음",
      effectProfit: "예상 +200만원",
      difficulty: "중",
      grade: "대기",
      score: 0
    },
    {
      id: 2,
      subCategory: "단종수주 확대",
      content: "소형 저수익 수동 현장을 자동 설계 연계하여 설계팀 납기 단축",
      goal: "주당 대응 10건 추가",
      status: "착수",
      result: "", // 빈칸 입력 필요
      effectShipment: "개인단종 활성화",
      effectMs: "M/S 유지",
      effectProfit: "간접 비용 절감",
      difficulty: "하",
      grade: "대기",
      score: 0
    }
  ];

  // 섹션 4: 익월(7월) 전략방향 설정 [입력 필요 영역 포함]
  const marketOutlook: MarketOutlookRow[] = [
    { segment: "전체", nextMonth: 0, prevYear: 950 + seed * 10, prevYearDiff: 0, prevMonth: 900 + seed * 5, prevMonthDiff: 0, currMonth: 920, currMonthDiff: 0 },
    { segment: "대기업", nextMonth: 0, prevYear: 500 + seed * 5, prevYearDiff: 0, prevMonth: 480, prevMonthDiff: 0, currMonth: 490, currMonthDiff: 0 },
    { segment: "개인단종", nextMonth: 0, prevYear: 300 + seed * 3, prevYearDiff: 0, prevMonth: 290, prevMonthDiff: 0, currMonth: 295, currMonthDiff: 0 },
    { segment: "관수", nextMonth: 0, prevYear: 150 + seed * 2, prevYearDiff: 0, prevMonth: 130, prevMonthDiff: 0, currMonth: 135, currMonthDiff: 0 }
  ];

  const strategy: StrategySet = {
    shortPhrase: seed % 2 === 0 ? "손익 관리 중심의 정예 영업망 확대 및 내실 경영" : "고객 맞춤형 납기 혁신으로 M/S 지배력 강화",
    keyTasks: [
      "개인/단종 전문 유통망 중심의 물량 집중 및 가격 회복 조치",
      "제조 원가 혁신 및 공장 고정비 누수 원천 차단"
    ],
    actionItems: [
      "수도권 및 인근 광역 대리점 신규 입점 지원 및 거래 조건 유연화",
      "품질 이슈 제로화를 위한 부품 검수 기준 한 단계 상향"
    ],
    suitabilityScore: 3,
    challengeScore: 3
  };

  // 섹션 5: 익월(7월) Lever pool 설정 [입력 필요 영역 포함]
  const nextMonthLeverPool: LeverItem[] = [
    {
      id: 1,
      subCategory: "원가절감",
      content: "", // 입력 필요
      goal: "", // 입력 필요
      status: "수립",
      result: "-",
      effectShipment: "",
      effectMs: "",
      effectProfit: "",
      difficulty: "중",
      grade: "대기"
    },
    {
      id: 2,
      subCategory: "단가상승",
      content: "", // 입력 필요
      goal: "", // 입력 필요
      status: "수립",
      result: "-",
      effectShipment: "",
      effectMs: "",
      effectProfit: "",
      difficulty: "상",
      grade: "대기"
    }
  ];

  // 섹션 6: 2026년 장기 과제 (공장 주요 이슈사항)
  const longTermTasks: LongTermTask[] = [
    {
      id: 1,
      issue: "공장 폐수 정화시설 노후 모터 전면 교체 및 친환경 에너지 전환 준비",
      goal: "수질 및 에너지 효율 개선 (친환경 인증)",
      timeline: "2026-11-30",
      progress: "교체 후보 업체 선정 완료 및 이사회 승인 대기 중"
    },
    {
      id: 2,
      issue: "생산 핵심 인력 3교대 전환 체제 효율성 극대화 및 안전 재해 교육 정례화",
      goal: "산업 재해 제로화(0건) 및 가동률 95% 달성",
      timeline: "2026-12-31",
      progress: "상반기 무재해 달성 및 당월 현장 안전 진단 1회 완료"
    }
  ];

  // 초기 상태에서는 이미 제출된 샘플로 만들어서 관리자 대시보드에서 보이면 좋다.
  // 일부 특정 사업장은 기본 제출 완료 상태로, 일부는 작성률이 있는 것처럼 세팅합니다.
  const sampleSubmittedBranches = ["bucheon", "ansan", "gimhae"];
  const sampleWorkingBranches = ["gangseo", "incheon", "suwon", "songdo"];
  
  const isSubmitted = sampleSubmittedBranches.includes(branchId);
  const writeProgress = isSubmitted ? 100 : sampleWorkingBranches.includes(branchId) ? 65 : 15;

  return {
    branchId,
    branchName,
    year,
    month,
    isSubmitted,
    submittedAt: isSubmitted ? "2026-06-10 14:05" : undefined,
    submittedBy: isSubmitted ? `${branchName} 공장장` : undefined,
    writeProgress,
    performanceTable,
    volumeTable,
    msTable,
    profitInfo,
    unitPriceTable,
    orderStatus,
    evaluations,
    prevMonthLeverPool,
    currMonthLeverPool,
    marketOutlook,
    opportunities: "현장 기인 자재 조달 단가 안정화 및 계절적 성수기 진입 호재 예상. 단, 대규모 신축 아파트 단지 토목 공사 착공 증가.",
    crises: "인근 경쟁 공장의 저가 공세 지속, 건설 경기 둔화 우려에 따른 전반적인 원자재 코스트 압박 위험 상존.",
    strategy,
    nextMonthLeverPool,
    longTermTasks
  };
};

// 23개 전 사업장의 레포트 통합 초기화 및 반환
export const getOrInitReports = (): Record<string, ReportData> => {
  const stored = localStorage.getItem("STRATEGIC_REPORTS_V1");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse stored reports", e);
    }
  }

  // 로컬 스토리지가 없을 시 초기화
  const initMap: Record<string, ReportData> = {};
  BRANCH_LIST.forEach((br) => {
    if (!br.isManager) {
      initMap[br.id] = createDefaultReport(br.id, br.name);
    }
  });

  localStorage.setItem("STRATEGIC_REPORTS_V1", JSON.stringify(initMap));
  return initMap;
};

// 특정 사업장 데이터 저장
export const saveReport = (branchId: string, data: ReportData) => {
  const current = getOrInitReports();
  current[branchId] = data;
  localStorage.setItem("STRATEGIC_REPORTS_V1", JSON.stringify(current));
};

// 전체 레포트 일괄 저장
export const saveAllReports = (data: Record<string, ReportData>) => {
  localStorage.setItem("STRATEGIC_REPORTS_V1", JSON.stringify(data));
};

// 이전 달 데이터(예: 5월)라고 가정한 시뮬레이션 데이터를 제공 (이월 기능 테스트용)
// 이 기능은 사용자가 '전월 데이터 불러오기'를 행할 때 작동하게 할 것임
export const getPrevMonthMockData = (branchId: string): { prevLever: LeverItem[]; prevStrategy: StrategySet } => {
  const seed = (branchId.charCodeAt(0) + branchId.charCodeAt(branchId.length - 1)) % 10;
  return {
    prevLever: [
      {
        id: 11,
        subCategory: "공장혁신",
        content: `[이월 데이터] ${branchId.toUpperCase()} 가공 라인 로스율 최적화 설계`,
        goal: "가공 로스 1.2% -> 0.8% 절감",
        status: "이행완료",
        result: "월간 450만원 원가 가공액 절감 효과 확인",
        effectShipment: "물량 공급 병목 해결",
        effectMs: "+0.1%",
        effectProfit: "+450만원",
        difficulty: "중",
        grade: "S"
      },
      {
        id: 12,
        subCategory: "고객관리",
        content: `[이월 데이터] 주요 정기 출하선 5곳 단가 보전 및 단기 결제 유도`,
        goal: "결제 기일 평균 10일 단축",
        status: "이행완료",
        result: "평균 수수율 개선 및 부실 여신 위험 완전 제거",
        effectShipment: "고정 매출 물량 확보",
        effectMs: "유지",
        effectProfit: "금융 비용 +120만원 절감 효과",
        difficulty: "하",
        grade: "A"
      }
    ],
    prevStrategy: {
      shortPhrase: "수익성 최우선 품종 믹스 개선 및 선제적 리스크 방어",
      keyTasks: [
        "고단가 개인단종 주력 상품 거래 영업 비중 50% 이상 도달",
        "생산 공장 불량률 최소화 및 물류 보관료 슬림화"
      ],
      actionItems: [
        "영업 사원별 수주 포트폴리오 기여도 평가 정규화",
        "자재 재고 연령 분석을 통한 장기체화 원외 처분 추진"
      ],
      suitabilityScore: 4,
      challengeScore: 4
    }
  };
};

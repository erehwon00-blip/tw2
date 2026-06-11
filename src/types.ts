/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PerformanceRow {
  category: string; // "출하-대기업", "출하-개인단종", "출하-관수", "원가관리-공헌이익률", "원가관리-고정비", "원가관리-영업이익액", "M/S-대기업", "M/S-개인단종", "M/S-관수"
  prevYearMonth: number; // 전년동월
  prevMonth: number; // 전월
  businessPlan: number; // 사업계획
  monthGoal: number; // 월 목표
  actualRate: number; // 실적 (%)
  forecastNextMonthPrevYear: number; // 6월예상 전년동월
  forecastNextMonthPlan: number; // 6월예상 사업계획
  forecastNextMonthGoal: number; // 6월예상 월 목표
  forecastNextMonthRate: number; // 6월예상 예상실적(%) [입력필요]
  targetFuturePrevYear: number; // 7월목표 전년동월
  targetFuturePlan: number; // 7월목표 사업계획
  targetFutureGoalRate: number; // 7월목표 월 목표(%) [입력필요]
}

export interface VolumeRow {
  segment: "소계" | "대기업" | "개인단종" | "관수";
  prevMonth: number; // 전월
  currMonth: number; // 당월 [입력필요, 단 소계는 자동계산]
  prevMonthDiff?: number; // 전월비 (자동계산)
  nextMonth: number; // 익월 [입력필요, 단 소계는 자동계산]
  currMonthDiff?: number; // 당월비 (자동계산)
}

export interface MsRow {
  segment: "대기업" | "개인단종" | "관수" | "전체";
  cum2025: number; // 25년 누적
  cum2026: number; // 26년 누적
  highest: number; // 최고
  lowest: number; // 최저
  forecastNextMonth: number; // 6월 예상 [입력필요]
  targetFuture: number; // 7월 목표 [입력필요]
}

export interface ProfitRow {
  marginCum2025: number; // 이익률 25년 누적
  marginCum2026: number; // 이익률 26년 누적
  marginPrevMonth: number; // 이익률 전월 실적
  jeoksu: number; // 적수
  salt: number; // 소금
}

export interface UnitPriceRow {
  segment: "대기업" | "개인단종" | "관수" | "평균";
  cum2025: number; // 25년 누적
  cum2026: number; // 26년 누적
  prevMonth: number; // 5월 실적
  forecastNextMonth: number; // 6월 예상 [입력필요]
  targetFuture: number; // 7월 목표 [입력필요]
}

export interface OrderStatus {
  orderCount: number; // 수주건수
  designTeam: string; // 설계팀
  orderBacklog: number; // 수주잔량
  prevMonthPerformance: number; // 전월실적
  annualGoal: number; // 연간목표
  progressRate: number; // 진척률(%)
}

export interface MetricEvaluation {
  metric: "M/S" | "공헌이익률" | "고정비";
  prevMonthActual: number; // 전월실적(달성률)
  evaluationGrade: "S" | "A" | "B" | "C" | "D"; // 평가등급
}

export interface LeverItem {
  id: number;
  subCategory: string; // 중분류 (예: 단가인상, 신규수요 등)
  content: string; // Lever (구체적 활동 내용) [입력필요]
  goal: string; // Lever 목표(정량화) [입력필요]
  status: string; // 추진현황 [입력필요]
  result: string; // 결과 [입력필요]
  effectShipment: string; // 효과/기대효과 - 출하
  effectMs: string; // 효과/기대효과 - M/S
  effectProfit: string; // 효과/기대효과 - 이익
  difficulty?: "상" | "중" | "하"; // 난이도
  grade: "S" | "A" | "B" | "C" | "D" | "대기"; // 최종 등급 / 평가 등급
  score?: number; // 평가 점수
}

export interface MarketOutlookRow {
  segment: "전체" | "대기업" | "개인단종" | "관수";
  nextMonth: number; // 익월 [입력]
  prevYear: number; // 전년
  prevYearDiff: number; // 전년비 (자동계산)
  prevMonth: number; // 전월
  prevMonthDiff: number; // 전월비 (자동계산)
  currMonth: number; // 당월
  currMonthDiff: number; // 당월비 (자동계산)
}

export interface StrategySet {
  shortPhrase: string; // 한줄전략
  keyTasks: string[]; // 중점관리사항
  actionItems: string[]; // 세부방안
  suitabilityScore: number; // 적정성 점수 (1~5)
  challengeScore: number; // 도전성 점수 (1~5)
}

export interface LongTermTask {
  id: number;
  issue: string; // 이슈 내용
  goal: string; // 목표
  timeline: string; // 목표기간
  progress: string; // 진척사항 수시 업데이트
}

export interface ReportData {
  branchId: string; // 사업장 코드 (부천, 강서 등)
  branchName: string; // 사업장 이름
  year: number;
  month: number;
  isSubmitted: boolean;
  submittedAt?: string;
  submittedBy?: string;
  writeProgress: number; // 작성률 (0 ~ 100 %)
  
  // 섹션 1
  performanceTable: PerformanceRow[];
  volumeTable: VolumeRow[];
  msTable: MsRow[];
  profitInfo: ProfitRow;
  unitPriceTable: UnitPriceRow[];
  orderStatus: OrderStatus;
  evaluations: MetricEvaluation[];

  // 섹션 2: 전월 Lever pool (5월)
  prevMonthLeverPool: LeverItem[];

  // 섹션 3: 당월 Lever pool (6월)
  currMonthLeverPool: LeverItem[];

  // 섹션 4: 익월 전략방향 (7월)
  marketOutlook: MarketOutlookRow[];
  opportunities: string; // 기회요인
  crises: string; // 위기요인
  strategy: StrategySet;

  // 섹션 5: 익월 Lever pool (7월)
  nextMonthLeverPool: LeverItem[];

  // 섹션 6: 2026 장기 과제
  longTermTasks: LongTermTask[];
}

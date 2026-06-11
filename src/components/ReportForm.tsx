/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ReportData, PerformanceRow, VolumeRow, MsRow, UnitPriceRow, LeverItem, LongTermTask, MarketOutlookRow } from "../types";
import { 
  getPrevMonthMockData, 
  safeDivide, 
  saveReport 
} from "../data/mockData";
import { 
  ArrowLeft, 
  Save, 
  CheckSquare, 
  Plus, 
  Trash2, 
  AlertCircle, 
  Info, 
  HelpCircle,
  TrendingDown,
  TrendingUp,
  FileText,
  Zap,
  ArrowRightLeft
} from "lucide-react";

interface ReportFormProps {
  branchId: string;
  branchName: string;
  initialData: ReportData;
  onBack: () => void;
  onSaveSuccess: () => void;
  isManagerView: boolean;
}

export default function ReportForm({ branchId, branchName, initialData, onBack, onSaveSuccess, isManagerView }: ReportFormProps) {
  const [formData, setFormData] = useState<ReportData | null>(null);
  const [activeTab, setActiveTab] = useState<"performance" | "levers" | "strategy" | "longterm">("performance");
  const [isModified, setIsModified] = useState(false);
  
  // 데이터 불러오기 및 초기화
  useEffect(() => {
    if (initialData) {
      // 깊은 복사로 상태 오염 방지
      setFormData(JSON.parse(JSON.stringify(initialData)));
    }
  }, [initialData]);

  if (!formData) return <div className="text-center py-12">로딩 중...</div>;

  // 작성률 계산 함수 (필수 입력값들이 채워졌는지 분석)
  const calculateProgress = (data: ReportData): number => {
    let filled = 0;
    let total = 0;

    // 1. 주요실적 6월예상, 7월목표
    data.performanceTable.forEach(p => {
      total += 2;
      if (p.forecastNextMonthRate > 0) filled++;
      if (p.targetFutureGoalRate > 0) filled++;
    });

    // 2. 물동량 당월, 익월
    data.volumeTable.forEach(v => {
      if (v.segment !== "소계") {
        total += 2;
        if (v.currMonth > 0) filled++;
        if (v.nextMonth > 0) filled++;
      }
    });

    // 3. MS 예상, 목표
    data.msTable.forEach(ms => {
      total += 2;
      if (ms.forecastNextMonth > 0) filled++;
      if (ms.targetFuture > 0) filled++;
    });

    // 4. 단가 예상, 목표
    data.unitPriceTable.forEach(u => {
      total += 2;
      if (u.forecastNextMonth > 0) filled++;
      if (u.targetFuture > 0) filled++;
    });

    // 5. 당월 레버 결과
    data.currMonthLeverPool.forEach(l => {
      total += 1;
      if (l.result.trim()) filled++;
    });

    // 6. 전략
    total += 3;
    if (data.strategy.shortPhrase.trim()) filled++;
    if (data.opportunities.trim()) filled++;
    if (data.crises.trim()) filled++;

    const percent = Math.min(100, Math.round((filled / total) * 100));
    return percent;
  };

  // 1-1. 주요 실적/목표 값 핸들링
  const handlePerformanceChange = (index: number, field: keyof PerformanceRow, val: string) => {
    const numVal = parseFloat(val) || 0;
    const updatedTable = [...formData.performanceTable];
    updatedTable[index] = { ...updatedTable[index], [field]: numVal };
    
    // 이율이나 계산이 있으면 추가 처리 가능
    const nextData = { ...formData, performanceTable: updatedTable };
    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
  };

  // 1-2. 물동량 직접 입력 & 자동 소계 계산
  const handleVolumeChange = (segment: string, field: "currMonth" | "nextMonth", val: string) => {
    const numVal = parseFloat(val) || 0;
    const updatedTable = formData.volumeTable.map(v => {
      if (v.segment === segment) {
        const nextV = { ...v, [field]: numVal };
        // 전월비 계산: (당월 - 전월) / 전월 * 100
        if (field === "currMonth") {
          nextV.prevMonthDiff = safeDivide(nextV.currMonth - nextV.prevMonth, nextV.prevMonth);
        }
        // 당월비 계산: (익월 - 당월) / 당월 * 100
        if (field === "nextMonth") {
          nextV.currMonthDiff = safeDivide(nextV.nextMonth - nextV.currMonth, nextV.currMonth);
        }
        return nextV;
      }
      return v;
    });

    // 소계 행 재계산 (소계는 대기업 + 개인단종 + 관수)
    const activeSegments = updatedTable.filter(v => v.segment !== "소계");
    const prevSum = activeSegments.reduce((sum, item) => sum + item.prevMonth, 0);
    const currSum = activeSegments.reduce((sum, item) => sum + item.currMonth, 0);
    const nextSum = activeSegments.reduce((sum, item) => sum + item.nextMonth, 0);

    const reCalculated = updatedTable.map(v => {
      if (v.segment === "소계") {
        return {
          ...v,
          prevMonth: prevSum,
          currMonth: currSum,
          prevMonthDiff: safeDivide(currSum - prevSum, prevSum),
          nextMonth: nextSum,
          currMonthDiff: safeDivide(nextSum - currSum, currSum)
        };
      }
      return v;
    });

    const nextData = { ...formData, volumeTable: reCalculated };
    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
  };

  // 1-3. MS 현황
  const handleMsChange = (index: number, field: "forecastNextMonth" | "targetFuture", val: string) => {
    const numVal = parseFloat(val) || 0;
    const updatedTable = [...formData.msTable];
    updatedTable[index] = { ...updatedTable[index], [field]: numVal };

    const nextData = { ...formData, msTable: updatedTable };
    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
  };

  // 1-4. 군별 단가 현황
  const handleUnitPriceChange = (index: number, field: "forecastNextMonth" | "targetFuture", val: string) => {
    const numVal = parseFloat(val) || 0;
    const updatedTable = [...formData.unitPriceTable];
    updatedTable[index] = { ...updatedTable[index], [field]: numVal };

    // 평균 재계산
    const mainItems = updatedTable.filter(u => u.segment !== "평균");
    const avgForecast = Math.round(mainItems.reduce((sum, item) => sum + item.forecastNextMonth, 0) / mainItems.length);
    const avgTarget = Math.round(mainItems.reduce((sum, item) => sum + item.targetFuture, 0) / mainItems.length);

    const finalizedTable = updatedTable.map(u => {
      if (u.segment === "평균") {
        return { ...u, forecastNextMonth: avgForecast, targetFuture: avgTarget };
      }
      return u;
    });

    const nextData = { ...formData, unitPriceTable: finalizedTable };
    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
  };

  // 1-5. 수주 현황 및 기타 정보
  const handleOrderChange = (field: keyof typeof formData.orderStatus, val: string) => {
    const nextOrder = { ...formData.orderStatus };
    if (field === "designTeam") {
      nextOrder[field] = val;
    } else {
      const num = parseFloat(val) || 0;
      (nextOrder as any)[field] = num;
    }
    
    // 수주 진척률 자동 업데이트 (당월실적 / 연간목표 * 100)
    if (field === "prevMonthPerformance" || field === "annualGoal") {
      nextOrder.progressRate = safeDivide(nextOrder.prevMonthPerformance, nextOrder.annualGoal);
    }

    setFormData({ ...formData, orderStatus: nextOrder });
    setIsModified(true);
  };

  // 전월 데이터 이월 기능 (Carrying-over)
  const handleCarryForwardPrevMonth = () => {
    const prev = getPrevMonthMockData(branchId);
    
    // 이월된 레버를 "전월 Lever pool 결과" 에 채워넣기
    const updatedPrevLever = [...prev.prevLever];
    
    // 전략방향 설정 값 이월
    const updatedStrategy = {
      ...formData.strategy,
      shortPhrase: prev.prevStrategy.shortPhrase,
      keyTasks: prev.prevStrategy.keyTasks,
      actionItems: prev.prevStrategy.actionItems
    };

    const nextData = {
      ...formData,
      prevMonthLeverPool: updatedPrevLever,
      strategy: updatedStrategy
    };

    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
    alert("전월 실적 레버풀 및 핵심 전략 방향 데이터가 이월되어 연동되었습니다!");
  };

  // 2. 전월 Lever pool 수정
  const handlePrevLeverChange = (index: number, field: keyof LeverItem, val: string) => {
    const updatedTable = [...formData.prevMonthLeverPool];
    (updatedTable[index] as any)[field] = val;
    
    setFormData({ ...formData, prevMonthLeverPool: updatedTable });
    setIsModified(true);
  };

  // 3. 당월 Lever pool 수정
  const handleCurrLeverChange = (index: number, field: keyof LeverItem, val: string) => {
    const updatedTable = [...formData.currMonthLeverPool];
    if (field === "score") {
      const num = parseInt(val) || 0;
      updatedTable[index] = { ...updatedTable[index], score: num };
    } else {
      (updatedTable[index] as any)[field] = val;
    }
    
    const nextData = { ...formData, currMonthLeverPool: updatedTable };
    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
  };

  // 4. 익월 전략방향 기회/위기/한줄전략 수정
  const handleStrategyMetaChange = (field: "opportunities" | "crises", val: string) => {
    const nextData = { ...formData, [field]: val };
    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
  };

  const handleShortPhraseChange = (val: string) => {
    const nextStrategy = { ...formData.strategy, shortPhrase: val };
    const nextData = { ...formData, strategy: nextStrategy };
    nextData.writeProgress = calculateProgress(nextData);
    setFormData(nextData);
    setIsModified(true);
  };

  // 익월 시장전망 테이블 핸들링
  const handleMarketOutlookChange = (index: number, field: "nextMonth", val: string) => {
    const num = parseFloat(val) || 0;
    const updatedTable = [...formData.marketOutlook];
    const item = { ...updatedTable[index], [field]: num };
    
    // 전망 전월비 계산: (익월 - 전월) / 전월 * 100
    item.prevMonthDiff = safeDivide(item.nextMonth - item.prevMonth, item.prevMonth);
    // 전망 당월비 계산: (익월 - 당월) / 당월 * 100
    item.currMonthDiff = safeDivide(item.nextMonth - item.currMonth, item.currMonth);
    // 전망 전년비 계산: (익월 - 전년) / 전년 * 100
    item.prevYearDiff = safeDivide(item.nextMonth - item.prevYear, item.prevYear);

    updatedTable[index] = item;

    // 소계(전체) 업데이트
    const activeItems = updatedTable.filter(mo => mo.segment !== "전체");
    const nextSum = activeItems.reduce((sum, m) => sum + m.nextMonth, 0);

    const reCalculated = updatedTable.map(mo => {
      if (mo.segment === "전체") {
        return {
          ...mo,
          nextMonth: nextSum,
          prevMonthDiff: safeDivide(nextSum - mo.prevMonth, mo.prevMonth),
          currMonthDiff: safeDivide(nextSum - mo.currMonth, mo.currMonth),
          prevYearDiff: safeDivide(nextSum - mo.prevYear, mo.prevYear)
        };
      }
      return mo;
    });

    setFormData({ ...formData, marketOutlook: reCalculated });
    setIsModified(true);
  };

  // 중점관리사항 배열 추가/삭제
  const handleAddKeyTask = () => {
    const updatedTasks = [...formData.strategy.keyTasks, ""];
    setFormData({ ...formData, strategy: { ...formData.strategy, keyTasks: updatedTasks } });
    setIsModified(true);
  };

  const handleKeyTaskChange = (idx: number, val: string) => {
    const updatedTasks = [...formData.strategy.keyTasks];
    updatedTasks[idx] = val;
    setFormData({ ...formData, strategy: { ...formData.strategy, keyTasks: updatedTasks } });
    setIsModified(true);
  };

  const handleRemoveKeyTask = (idx: number) => {
    const updatedTasks = formData.strategy.keyTasks.filter((_, i) => i !== idx);
    setFormData({ ...formData, strategy: { ...formData.strategy, keyTasks: updatedTasks } });
    setIsModified(true);
  };

  // 세부방안 배열 추가/삭제
  const handleAddActionItem = () => {
    const updatedActions = [...formData.strategy.actionItems, ""];
    setFormData({ ...formData, strategy: { ...formData.strategy, actionItems: updatedActions } });
    setIsModified(true);
  };

  const handleActionItemChange = (idx: number, val: string) => {
    const updatedActions = [...formData.strategy.actionItems];
    updatedActions[idx] = val;
    setFormData({ ...formData, strategy: { ...formData.strategy, actionItems: updatedActions } });
    setIsModified(true);
  };

  const handleRemoveActionItem = (idx: number) => {
    const updatedActions = formData.strategy.actionItems.filter((_, i) => i !== idx);
    setFormData({ ...formData, strategy: { ...formData.strategy, actionItems: updatedActions } });
    setIsModified(true);
  };

  // 5. 익월 Lever pool 기입
  const handleNextLeverChange = (index: number, field: keyof LeverItem, val: string) => {
    const updatedTable = [...formData.nextMonthLeverPool];
    (updatedTable[index] as any)[field] = val;
    
    setFormData({ ...formData, nextMonthLeverPool: updatedTable });
    setIsModified(true);
  };

  // 6. 장기 연간 공장혁신 과제
  const handleLongTermChange = (index: number, field: keyof LongTermTask, val: string) => {
    const updatedList = [...formData.longTermTasks];
    (updatedList[index] as any)[field] = val;
    
    setFormData({ ...formData, longTermTasks: updatedList });
    setIsModified(true);
  };

  // 임시 저장
  const handleSaveDraft = () => {
    const draft = { ...formData };
    draft.writeProgress = calculateProgress(draft);
    saveReport(branchId, draft);
    setIsModified(false);
    alert(`${branchName} 사업장 보고서가 임시저장되었습니다!`);
  };

  // 제출하기 (제출 시 status 및 기명 결재 입력)
  const handleSubmitReport = () => {
    const confirmSubmit = window.confirm("본사 사업관리팀에 보고서 기명 결계를 송출하시겠습니까? 제출 후에도 수정은 가능합니다.");
    if (!confirmSubmit) return;

    const finalReport = {
      ...formData,
      isSubmitted: true,
      submittedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
      submittedBy: `${branchName} 공장보고책임자 / 지점장`
    };
    
    finalReport.writeProgress = 100; // 제출 시 작성완결 100%
    
    saveReport(branchId, finalReport);
    setFormData(finalReport);
    setIsModified(false);
    
    alert(`${branchName} 지점 자료가 성공적으로 취합 보고 완료되었습니다!`);
    onSaveSuccess();
  };

  return (
    <div className="space-y-6" id="report-form-container">
      {/* 폼 상단 내비/컨트롤 헤더 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            id="back-to-dashboard-btn"
            onClick={onBack}
            className="p-2 w-10 h-10 border border-neutral-200 rounded-xl hover:bg-neutral-50 flex items-center justify-center transition active:scale-95 text-neutral-600"
            title="뒤로가기"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-neutral-900 tracking-tight flex items-center gap-2">
              <span className="text-blue-600">{branchName} 사업장</span> 전략계획 자료 수립
            </h2>
            <p className="text-neutral-500 text-xs mt-0.5">2026년 6월 월간 성과 입력 및 7월 추진전략 수립 모듈</p>
          </div>
        </div>

        {/* 액션 컨트롤러 */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* 전월 데이터 이월 버튼 */}
          <button
            id="carry-forward-btn"
            onClick={handleCarryForwardPrevMonth}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 active:scale-95 transition"
          >
            <ArrowRightLeft size={14} />
            전월 데이터 이월연동
          </button>

          <button
            id="temp-save-btn"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-neutral-200 hover:bg-neutral-50 active:scale-95 transition text-neutral-700 bg-white"
          >
            <Save size={14} />
            임시저장
            {isModified && <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />}
          </button>

          <button
            id="final-submit-btn"
            onClick={handleSubmitReport}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition shadow-sm"
          >
            <CheckSquare size={14} />
            본사 제출하기
          </button>
        </div>
      </div>

      {/* 작성 가이드 메시지 */}
      <div className="bg-blue-50/50 rounded-2xl border border-blue-100/50 p-4 flex gap-3 text-xs leading-relaxed text-blue-800">
        <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">입력 도우미 가이드:</span> 화면 섹션 중 <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold border border-amber-200">주황색 테두리가 칠해진 영역</span>은 이번 달 전략회의 자료를 가동하기 위해 입력이 밀접히 권장되거나 필요한 <span className="font-bold">당월 필수 수기입력 영역</span>입니다. 그 외 출하 합계 소계, 요율, 전월비 성과 비율 등은 자동 합산 로직이 적용됩니다.
        </div>
      </div>

      {/* 작성 탭 네비게이션 */}
      <div className="flex border-b border-neutral-200">
        <button 
          onClick={() => setActiveTab("performance")}
          className={`px-5 py-3 font-semibold text-xs border-b-2 tracking-tight transition ${activeTab === "performance" ? "border-blue-600 text-blue-600 bg-blue-50/10" : "border-transparent text-neutral-500 hover:text-neutral-800"}`}
        >
          경영 실적 및 지표 (Dashboard & Metrics)
        </button>
        <button 
          onClick={() => setActiveTab("levers")}
          className={`px-5 py-3 font-semibold text-xs border-b-2 tracking-tight transition ${activeTab === "levers" ? "border-blue-600 text-blue-600 bg-blue-50/10" : "border-transparent text-neutral-500 hover:text-neutral-800"}`}
        >
          Lever Pool 개선과제 (5월/6월)
        </button>
        <button 
          onClick={() => setActiveTab("strategy")}
          className={`px-5 py-3 font-semibold text-xs border-b-2 tracking-tight transition ${activeTab === "strategy" ? "border-blue-600 text-blue-600 bg-blue-50/10" : "border-transparent text-neutral-500 hover:text-neutral-800"}`}
        >
          익월(7월) 전략 및 Lever Pool
        </button>
        <button 
          onClick={() => setActiveTab("longterm")}
          className={`px-5 py-3 font-semibold text-xs border-b-2 tracking-tight transition ${activeTab === "longterm" ? "border-blue-600 text-blue-600 bg-blue-50/10" : "border-transparent text-neutral-500 hover:text-neutral-800"}`}
        >
          2026 기획 장기 과제
        </button>
      </div>

      {/* 탭 내용 */}
      <div className="space-y-6">
        
        {/* TAB 1: 경영 실적 및 지표 */}
        {activeTab === "performance" && (
          <div className="space-y-6">
            
            {/* 1.1 주요 실적 및 목표 테이블 */}
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
              <div className="p-4 bg-neutral-50 border-b border-neutral-100 flex items-center justify-between">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-blue-600 rounded"></span>
                  섹션 1. 주요 실적 및 목표 종합 지표 관리
                </span>
                <span className="text-[10px] text-neutral-500 font-medium">관리손익 및 물동량 성과 연계</span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-100/50 text-[11px] text-neutral-600 font-bold border-b border-neutral-200">
                      <th className="p-3 w-1/5">구분 축</th>
                      <th className="p-3">전년동월</th>
                      <th className="p-3">전월실적</th>
                      <th className="p-3">사업계획</th>
                      <th className="p-3">월 목표</th>
                      <th className="p-3">실적(%)</th>
                      <th className="p-3 bg-amber-50 text-amber-900 border-x border-amber-100">6월 예상실적 (%)</th>
                      <th className="p-3 bg-blue-50 text-blue-900 border-r border-blue-100">7월 월목표 (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.performanceTable.map((row, idx) => {
                      const isKpiNeeded = true;
                      
                      return (
                        <tr key={idx} className="border-b border-neutral-100 hover:bg-neutral-50/30">
                          <td className="p-3 font-semibold text-neutral-800">{row.category}</td>
                          <td className="p-3 text-neutral-600 font-mono">{row.prevYearMonth.toLocaleString()}</td>
                          <td className="p-3 text-neutral-600 font-mono">{row.prevMonth.toLocaleString()}</td>
                          <td className="p-3 text-neutral-600 font-mono">{row.businessPlan.toLocaleString()}</td>
                          <td className="p-3 text-neutral-600 font-mono">{row.monthGoal.toLocaleString()}</td>
                          <td className="p-3 font-bold text-blue-600 font-mono">{row.actualRate}%</td>
                          
                          {/* 6월 예상 수량 입력란 */}
                          <td className="p-2 bg-amber-50/50 border-x border-amber-100">
                            <input 
                              type="number" 
                              step="0.1"
                              value={row.forecastNextMonthRate || ""}
                              onChange={(e) => handlePerformanceChange(idx, "forecastNextMonthRate", e.target.value)}
                              placeholder="입력 필요"
                              className="w-full text-center py-1.5 border border-amber-300 rounded bg-white text-xs text-amber-950 focus:outline-none focus:ring-1 focus:ring-amber-500 font-bold font-mono"
                            />
                          </td>

                          {/* 7월 물량 목표 수율 */}
                          <td className="p-2 bg-blue-50/40 border-r border-blue-100">
                            <input 
                              type="number" 
                              step="0.1"
                              value={row.targetFutureGoalRate || ""}
                              onChange={(e) => handlePerformanceChange(idx, "targetFutureGoalRate", e.target.value)}
                              placeholder="입력 필요"
                              className="w-full text-center py-1.5 border border-blue-200 rounded bg-white text-xs text-blue-950 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold font-mono"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 1.2 물동량 권장 및 군별 M/S 주요 현황 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* 물동량 (소계, 대기업, 개인단종, 관수) */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden flex flex-col justify-between">
                <div className="p-4 bg-neutral-50 border-b border-neutral-100">
                  <span className="font-bold text-neutral-800 text-sm">물동량 권장 및 수급 상황 (톤)</span>
                  <p className="text-[10px] text-neutral-400 mt-1">소계는 서브 항목 입력 시 자동 합산 계산됩니다.</p>
                </div>
                <div className="p-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 font-bold text-neutral-600">
                        <th className="p-2">구분 군</th>
                        <th className="p-2">전월</th>
                        <th className="p-2 bg-amber-50 text-amber-900 border-x border-amber-100">당월 (6월)</th>
                        <th className="p-2 text-center">전월비</th>
                        <th className="p-2 bg-blue-50 text-blue-900 border-x border-blue-100">익월계획 (7월)</th>
                        <th className="p-2 text-center">당월비</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.volumeTable.map((row, i) => {
                        const isSum = row.segment === "소계";
                        return (
                          <tr key={i} className={`border-b border-neutral-100 ${isSum ? "bg-neutral-50 font-bold" : ""}`}>
                            <td className="p-2.5 font-semibold">{row.segment}</td>
                            <td className="p-2.5 font-mono">{row.prevMonth.toLocaleString()}</td>
                            
                            {/* 당월 실적 */}
                            <td className={`p-1.5 ${isSum ? "" : "bg-amber-50/40 border-x border-amber-100"}`}>
                              {isSum ? (
                                <span className="font-bold text-amber-900 px-2 font-mono">{(row.currMonth || 0).toLocaleString()}</span>
                              ) : (
                                <input 
                                  type="number"
                                  value={row.currMonth || ""}
                                  onChange={(e) => handleVolumeChange(row.segment, "currMonth", e.target.value)}
                                  placeholder="수량"
                                  className="w-full py-1 border border-amber-300 rounded font-normal font-mono text-center text-xs focus:ring-1 focus:ring-amber-500"
                                />
                              )}
                            </td>
                            
                            {/* 전월비 */}
                            <td className="p-2.5 text-center font-mono">
                              {row.prevMonthDiff !== undefined ? (
                                <span className={row.prevMonthDiff >= 0 ? "text-emerald-600" : "text-rose-500"}>
                                  {row.prevMonthDiff}%
                                </span>
                              ) : "-"}
                            </td>
                            
                            {/* 익월 계획 */}
                            <td className={`p-1.5 ${isSum ? "" : "bg-blue-50/30 border-x border-blue-100"}`}>
                              {isSum ? (
                                <span className="font-bold text-blue-900 px-2 font-mono">{(row.nextMonth || 0).toLocaleString()}</span>
                              ) : (
                                <input 
                                  type="number"
                                  value={row.nextMonth || ""}
                                  onChange={(e) => handleVolumeChange(row.segment, "nextMonth", e.target.value)}
                                  placeholder="계획"
                                  className="w-full py-1 border border-blue-200 rounded font-normal font-mono text-center text-xs focus:ring-1 focus:ring-blue-500"
                                />
                              )}
                            </td>
                            
                            {/* 당월비 */}
                            <td className="p-2.5 text-center font-mono">
                              {row.currMonthDiff !== undefined ? (
                                <span className={row.currMonthDiff >= 0 ? "text-emerald-600" : "text-rose-500"}>
                                  {row.currMonthDiff}%
                                </span>
                              ) : "-"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* M/S 현황 */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden flex flex-col justify-between">
                <div className="p-4 bg-neutral-50 border-b border-neutral-100">
                  <span className="font-bold text-neutral-800 text-sm">군별 M/S 주요 지표 추이 (%)</span>
                  <p className="text-[10px] text-neutral-400 mt-1">지역 핵심 점유율 수준을 조율합니다.</p>
                </div>
                <div className="p-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 font-bold text-neutral-600">
                        <th className="p-2">구분 군</th>
                        <th className="p-2">25년누적</th>
                        <th className="p-2">26년누적</th>
                        <th className="p-2">최고 / 최저</th>
                        <th className="p-2 bg-amber-50 text-amber-950 border-x border-amber-100">6월예상 (%)</th>
                        <th className="p-2 bg-blue-50 text-blue-950 border-x border-blue-100">7월목표 (%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.msTable.map((row, idx) => (
                        <tr key={idx} className="border-b border-neutral-100">
                          <td className="p-2.5 font-semibold text-neutral-800">{row.segment}</td>
                          <td className="p-2.5 font-mono text-neutral-600">{row.cum2025}%</td>
                          <td className="p-2.5 font-mono text-neutral-600">{row.cum2026}%</td>
                          <td className="p-2.5 font-mono text-neutral-500 text-xs">
                            {row.highest}% / <span className="text-neutral-400">{row.lowest}%</span>
                          </td>
                          
                          {/* 6월예상 */}
                          <td className="p-1 px-2 bg-amber-50/40 border-x border-amber-100">
                            <input 
                              type="number"
                              step="0.1"
                              value={row.forecastNextMonth || ""}
                              onChange={(e) => handleMsChange(idx, "forecastNextMonth", e.target.value)}
                              placeholder="..."
                              className="w-full py-1 px-1.5 text-center border border-amber-300 rounded font-mono"
                            />
                          </td>

                          {/* 7월목표 */}
                          <td className="p-1 px-2 bg-blue-50/30 border-x border-blue-100">
                            <input 
                              type="number"
                              step="0.1"
                              value={row.targetFuture || ""}
                              onChange={(e) => handleMsChange(idx, "targetFuture", e.target.value)}
                              placeholder="..."
                              className="w-full py-1 px-1.5 text-center border border-blue-200 rounded font-mono"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 1.3 영업이익 및 군별 단가 현황 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* 이익/단가 관리 */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 space-y-4">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-teal-600 rounded"></span>
                  영업이익 및 원외 적수/소금 현지 관리지표
                </span>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                    <p className="text-[10px] text-neutral-400 font-semibold">25년누적 영업이익률</p>
                    <p className="text-sm font-bold text-neutral-800 font-mono mt-1">{formData.profitInfo.marginCum2025}%</p>
                  </div>
                  <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                    <p className="text-[10px] text-neutral-400 font-semibold">26년누적 영업이익률</p>
                    <p className="text-sm font-bold text-neutral-800 font-mono mt-1">{formData.profitInfo.marginCum2026}%</p>
                  </div>
                  <div className="bg-teal-50/10 p-3 rounded-xl border border-teal-100">
                    <p className="text-[10px] text-teal-600 font-bold">5월 실적 이익률</p>
                    <p className="text-sm font-bold text-teal-700 font-mono mt-1">{formData.profitInfo.marginPrevMonth}%</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-neutral-700">관리 손익 적수 (m² 당)</label>
                    <input 
                      type="number"
                      value={formData.profitInfo.jeoksu || ""}
                      onChange={(e) => setFormData({
                        ...formData,
                        profitInfo: { ...formData.profitInfo, jeoksu: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full py-1.5 px-3 text-xs border border-neutral-200 rounded-xl font-mono text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-neutral-700">여신 손해 소금 단지 (m² 당)</label>
                    <input 
                      type="number"
                      value={formData.profitInfo.salt || ""}
                      onChange={(e) => setFormData({
                        ...formData,
                        profitInfo: { ...formData.profitInfo, salt: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full py-1.5 px-3 text-xs border border-neutral-200 rounded-xl font-mono text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 단가현황 */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden flex flex-col justify-between">
                <div className="p-4 bg-neutral-50 border-b border-neutral-100">
                  <span className="font-bold text-neutral-800 text-sm">군별 판매단가 수립 (원/㎡)</span>
                  <p className="text-[10px] text-neutral-400 mt-1">평균 행은 주거래 품종에 비례하여 자동 계산됩니다.</p>
                </div>
                <div className="p-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 font-bold text-neutral-600">
                        <th className="p-2">구분 군</th>
                        <th className="p-2">25년누적</th>
                        <th className="p-2">5월실적</th>
                        <th className="p-2 bg-amber-50 text-amber-950 border-x border-amber-100">6월예상 단가</th>
                        <th className="p-2 bg-blue-50 text-blue-950 border-x border-blue-100">7월목표 단가</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.unitPriceTable.map((row, idx) => {
                        const isAvg = row.segment === "평균";
                        return (
                          <tr key={idx} className={`border-b border-neutral-100 ${isAvg ? "bg-neutral-50 font-bold" : ""}`}>
                            <td className="p-2.5 font-semibold text-neutral-800">{row.segment}</td>
                            <td className="p-2.5 font-mono text-neutral-600">{row.cum2025.toLocaleString()}원</td>
                            <td className="p-2.5 font-mono text-neutral-600">{row.prevMonth.toLocaleString()}원</td>
                            
                            {/* 6월예상 */}
                            <td className={`p-1 ${isAvg ? "" : "bg-amber-50/40 border-x border-amber-100"}`}>
                              {isAvg ? (
                                <span className="font-bold text-amber-900 font-mono pl-3">{row.forecastNextMonth?.toLocaleString()}원</span>
                              ) : (
                                <input 
                                  type="number"
                                  value={row.forecastNextMonth || ""}
                                  onChange={(e) => handleUnitPriceChange(idx, "forecastNextMonth", e.target.value)}
                                  placeholder="단가"
                                  className="w-full py-1 px-1.5 text-center border border-amber-300 rounded font-mono"
                                />
                              )}
                            </td>

                            {/* 7월목표 */}
                            <td className={`p-1 ${isAvg ? "" : "bg-blue-50/20 border-x border-blue-100"}`}>
                              {isAvg ? (
                                <span className="font-bold text-blue-900 font-mono pl-3">{row.targetFuture?.toLocaleString()}원</span>
                              ) : (
                                <input 
                                  type="number"
                                  value={row.targetFuture || ""}
                                  onChange={(e) => handleUnitPriceChange(idx, "targetFuture", e.target.value)}
                                  placeholder="단가"
                                  className="w-full py-1 px-1.5 text-center border border-blue-200 rounded font-mono"
                                />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 1.4 수주 및 성과 평가 피드백 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* 개인/단종 수주수량 */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 space-y-4">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-violet-600 rounded"></span>
                  개인/단종 수주 및 설계팀 연간 진척 (㎡)
                </span>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-neutral-400 font-bold">당월 수주건수</span>
                    <input 
                      type="number" 
                      value={formData.orderStatus.orderCount}
                      onChange={(e) => handleOrderChange("orderCount", e.target.value)}
                      className="w-full p-2 py-1.5 border border-neutral-200 rounded-xl text-neutral-800 font-bold font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-neutral-400 font-bold">교체 배치 설계팀</span>
                    <input 
                      type="text" 
                      value={formData.orderStatus.designTeam}
                      onChange={(e) => handleOrderChange("designTeam", e.target.value)}
                      className="w-full p-2 py-1.5 border border-neutral-200 rounded-xl text-neutral-800 font-medium text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-neutral-400 font-bold">수주 잔량</span>
                    <input 
                      type="number" 
                      value={formData.orderStatus.orderBacklog}
                      onChange={(e) => handleOrderChange("orderBacklog", e.target.value)}
                      className="w-full p-2 py-1.5 border border-neutral-200 rounded-xl text-neutral-800 font-bold font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-violet-50/30 p-3.5 rounded-2xl border border-violet-100/50">
                  <div className="space-y-1">
                    <span className="text-[10px] text-violet-600 font-bold">당월 실제 이행실량 (톤)</span>
                    <input 
                      type="number" 
                      value={formData.orderStatus.prevMonthPerformance}
                      onChange={(e) => handleOrderChange("prevMonthPerformance", e.target.value)}
                      className="w-full p-2 py-1 border border-violet-200 bg-white rounded-xl text-violet-950 font-bold font-mono text-xs focus:ring-1 focus:ring-violet-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-neutral-500 font-bold">연간 출하 목표 기안</span>
                    <p className="text-sm font-bold text-neutral-800 font-mono py-1.5">{formData.orderStatus.annualGoal?.toLocaleString()} 톤</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-semibold text-neutral-500">연간 수주계약 누계 진척율:</span>
                  <span className="text-violet-700 font-extrabold font-mono">{formData.orderStatus.progressRate}% 달성 중</span>
                </div>
              </div>

              {/* 실적 및 난이도 기반 평가 피드백 */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 flex flex-col justify-between">
                <div>
                  <span className="font-bold text-neutral-800 text-sm flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-3 bg-amber-600 rounded"></span>
                    지식 성과 평가 및 지표 등급 피드백 (전월실적 기준)
                  </span>

                  <div className="space-y-3">
                    {formData.evaluations.map((ev, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 bg-neutral-50 rounded-xl border border-neutral-100">
                        <span className="font-semibold text-neutral-700 text-xs">{ev.metric} 달성도</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-neutral-500 font-sans">실적치: <span className="font-bold text-neutral-800 font-mono">{ev.prevMonthActual}%</span></span>
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                            ev.evaluationGrade === "S" ? "bg-amber-100 text-amber-700 border border-amber-200" :
                            ev.evaluationGrade === "A" ? "bg-green-100 text-green-700 border border-green-200" :
                            "bg-blue-100 text-blue-700 border border-blue-200"
                          }`}>
                            {ev.evaluationGrade}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[10px] text-neutral-400 italic text-right mt-3">※ 상기 검토 피드백은 전월 전략 연계성에 의거해 시스템이 자동 산출합니다.</p>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: Lever pool 개선과제 (5월/6월) */}
        {activeTab === "levers" && (
          <div className="space-y-6">
            
            {/* 5월 Lever pool 결과 검토 (전월 실적 리뷰) */}
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
              <div className="p-4 bg-neutral-800 border-b border-neutral-700 flex justify-between items-center text-white">
                <span className="font-bold text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-orange-500 rounded"></span>
                  섹션 2. 전월(5월) Lever pool 실행 결과 검토 (수익 회고)
                </span>
                <span className="text-[10px] bg-neutral-700 px-2 py-0.5 rounded font-medium">전월 실제 영향분석</span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-[11px] text-neutral-600 font-bold">
                      <th className="p-3 w-12">순번</th>
                      <th className="p-3 w-28">중분류</th>
                      <th className="p-3 w-1/4">Lever 란 (구체적 활동 내용)</th>
                      <th className="p-3">정량 목표치</th>
                      <th className="p-3">추진현황</th>
                      <th className="p-3 text-emerald-700">최종결과 실적</th>
                      <th className="p-3">등급</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.prevMonthLeverPool.map((item, idx) => (
                      <tr key={idx} className="border-b border-neutral-100 hover:bg-neutral-50/20">
                        <td className="p-3 font-semibold text-neutral-400">{idx + 1}</td>
                        <td className="p-3 font-semibold text-neutral-800">{item.subCategory}</td>
                        <td className="p-3 text-neutral-600">{item.content}</td>
                        <td className="p-3 text-neutral-500 font-medium">{item.goal}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 text-[10px] font-bold">
                            {item.status}
                          </span>
                        </td>
                        <td className="p-3 text-emerald-800 font-bold bg-emerald-50/20">{item.result || "-"}</td>
                        <td className="p-3">
                          <span className="font-extrabold text-blue-700 bg-blue-50 px-2 py-1 rounded text-[10px]">
                            {item.grade}등급
                          </span>
                        </td>
                      </tr>
                    ))}
                    {formData.prevMonthLeverPool.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-6 text-neutral-400">이월 연동을 실행하면 전월 실적 내용이 자동으로 표시됩니다. 상단 우측 이월 버튼을 눌러주세요.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 당월(6월) Lever pool 진척사항 모니터링 */}
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
              <div className="p-4 bg-neutral-50 border-b border-neutral-100 flex justify-between items-center">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-blue-600 rounded"></span>
                  섹션 3. 당월(6월) Lever pool 가동 진척사항 입력 [실시간 갱신]
                </span>
                <span className="text-[10px] text-amber-600 font-bold">지속 업데이트 항목</span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-[11px] text-neutral-600 font-bold">
                      <th className="p-3 w-12">순번</th>
                      <th className="p-3 w-28">중분류</th>
                      <th className="p-3 w-1/4">Lever 란 (구체적 활동 내용)</th>
                      <th className="p-3">정량 목표치</th>
                      <th className="p-3 w-24">추진 단계</th>
                      <th className="p-3 bg-amber-50 text-amber-900 border-x border-amber-100">당월 추진 결과 [정성서술 필수용]</th>
                      <th className="p-3 w-20">평가등급</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.currMonthLeverPool.map((item, idx) => (
                      <tr key={idx} className="border-b border-neutral-100 hover:bg-neutral-50/20">
                        <td className="p-3 font-semibold text-neutral-400">{idx + 1}</td>
                        <td className="p-3">
                          <input 
                            type="text"
                            value={item.subCategory}
                            onChange={(e) => handleCurrLeverChange(idx, "subCategory", e.target.value)}
                            className="font-semibold text-neutral-800 w-full p-1 border border-neutral-200 rounded text-xs bg-white"
                          />
                        </td>
                        <td className="p-3">
                          <textarea 
                            value={item.content}
                            onChange={(e) => handleCurrLeverChange(idx, "content", e.target.value)}
                            rows={2}
                            className="w-full p-2 border border-neutral-200 rounded text-xs text-neutral-700 bg-white"
                          />
                        </td>
                        <td className="p-3">
                          <input 
                            type="text"
                            value={item.goal}
                            onChange={(e) => handleCurrLeverChange(idx, "goal", e.target.value)}
                            className="w-full p-1 border border-neutral-200 rounded text-xs bg-white text-neutral-600"
                          />
                        </td>
                        <td className="p-3">
                          <select
                            value={item.status}
                            onChange={(e) => handleCurrLeverChange(idx, "status", e.target.value)}
                            className="w-full p-1 border border-neutral-200 bg-white rounded text-xs"
                          >
                            <option value="수립">수립</option>
                            <option value="착수">착수</option>
                            <option value="지연">지연</option>
                            <option value="진행중">진행중</option>
                            <option value="완료">완료</option>
                          </select>
                        </td>
                        
                        {/* 당월 추진 결과 서술란 */}
                        <td className="p-2 bg-amber-50/50 border-x border-amber-100">
                          <input 
                            type="text"
                            value={item.result}
                            onChange={(e) => handleCurrLeverChange(idx, "result", e.target.value)}
                            placeholder="실체 완료 성과 기입"
                            className="w-full p-2 border border-amber-300 rounded bg-white font-bold text-amber-950 text-xs focus:ring-1 focus:ring-amber-500"
                          />
                        </td>

                        <td className="p-3">
                          <select
                            value={item.grade}
                            onChange={(e) => handleCurrLeverChange(idx, "grade", e.target.value)}
                            className="w-full p-1 border border-neutral-200 bg-white rounded text-xs font-bold text-blue-600"
                          >
                            <option value="대기">대기</option>
                            <option value="S">S등급</option>
                            <option value="A">A등급</option>
                            <option value="B">B등급</option>
                            <option value="C">C등급</option>
                            <option value="D">D등급</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: 익월(7월) 전략 및 Lever Pool */}
        {activeTab === "strategy" && (
          <div className="space-y-6">
            
            {/* 익월 시장 전망 입력 테이블 */}
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
              <div className="p-4 bg-neutral-50 border-b border-neutral-100 flex justify-between items-center">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-blue-600 rounded"></span>
                  섹션 4-1. 익월 (7월) 시장 예측 전망 수치 보고
                </span>
                <span className="text-[10px] text-neutral-400">전년 체결 계약 및 관수 수급 고려</span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-600">
                      <th className="p-3">구분 구분</th>
                      <th className="p-3 bg-amber-50 text-amber-900 border-x border-amber-100 w-1/4">7월 예상 수량</th>
                      <th className="p-3">전년실량</th>
                      <th className="p-3">전년비(%)</th>
                      <th className="p-3">전월실량</th>
                      <th className="p-3">전월비(%)</th>
                      <th className="p-3">당월예계</th>
                      <th className="p-3">당월비(%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.marketOutlook.map((mo, idx) => {
                      const isSum = mo.segment === "전체";
                      return (
                        <tr key={idx} className={`border-b border-neutral-100 ${isSum ? "bg-neutral-50 font-semibold" : ""}`}>
                          <td className="p-3 font-semibold text-neutral-800">{mo.segment}</td>
                          
                          {/* 익월 입력 */}
                          <td className={`p-2 ${isSum ? "" : "bg-amber-50/40 border-x border-amber-100"}`}>
                            {isSum ? (
                              <span className="font-bold text-amber-950 pl-2 font-mono">{(mo.nextMonth || 0).toLocaleString()}</span>
                            ) : (
                              <input 
                                type="number"
                                value={mo.nextMonth || ""}
                                onChange={(e) => handleMarketOutlookChange(idx, "nextMonth", e.target.value)}
                                placeholder="예상 수량"
                                className="w-full text-center p-1.5 border border-amber-300 rounded font-normal font-mono"
                              />
                            )}
                          </td>

                          <td className="p-3 font-mono text-neutral-500">{mo.prevYear.toLocaleString()}</td>
                          <td className="p-3 text-neutral-600 font-mono">
                            <span className={mo.prevYearDiff >= 0 ? "text-emerald-600" : "text-rose-500"}>
                              {mo.prevYearDiff}%
                            </span>
                          </td>
                          <td className="p-3 font-mono text-neutral-500">{mo.prevMonth.toLocaleString()}</td>
                          <td className="p-3 text-neutral-600 font-mono">
                            <span className={mo.prevMonthDiff >= 0 ? "text-emerald-600" : "text-rose-500"}>
                              {mo.prevMonthDiff}%
                            </span>
                          </td>
                          <td className="p-3 font-mono text-neutral-500">{mo.currMonth.toLocaleString()}</td>
                          <td className="p-3 text-neutral-600 font-mono">
                            <span className={mo.currMonthDiff >= 0 ? "text-emerald-600" : "text-rose-500"}>
                              {mo.currMonthDiff}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 기회요인 vs 위기요인 및 핵심 캐치프레이즈 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* 기회 / 위기요인 자유기술 */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 space-y-4">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-emerald-600 rounded"></span>
                  전략 수립 필수 상황 - 기회요인 vs 위기요인 서술
                </span>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-700 block">7월 호재 및 기회요인 (Opportunities)</label>
                    <textarea 
                      value={formData.opportunities}
                      onChange={(e) => handleStrategyMetaChange("opportunities", e.target.value)}
                      rows={3}
                      placeholder="자유롭게 기술해 주세요."
                      className="w-full p-3 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-700 block">7월 한계 및 위기요인 (Threats & Crises)</label>
                    <textarea 
                      value={formData.crises}
                      onChange={(e) => handleStrategyMetaChange("crises", e.target.value)}
                      rows={3}
                      placeholder="자유롭게 기술해 주세요."
                      className="w-full p-3 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-700"
                    />
                  </div>
                </div>
              </div>

              {/* 전략 수립 컴포넌트 */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 space-y-4">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-indigo-600 rounded"></span>
                  섹션 4-2. 7월 중심 전략 방향 도출
                </span>

                {/* 한줄전략 */}
                <div className="space-y-1.5 bg-indigo-50/30 p-3 rounded-xl border border-indigo-100/50">
                  <label className="text-xs font-bold text-indigo-900 block">한줄전략 (Short-term 핵심 캐치프레이즈)</label>
                  <input 
                    type="text"
                    value={formData.strategy.shortPhrase}
                    onChange={(e) => handleShortPhraseChange(e.target.value)}
                    placeholder="예: 고객 맞춤 대응과 원사 다각화 마케팅 추진"
                    className="w-full p-2.5 text-xs bg-white border border-indigo-200 rounded-lg font-bold text-indigo-950 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* 중점관리사항 배열 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-neutral-700">중점관리사항 (Key Tasks)</label>
                    <button 
                      onClick={handleAddKeyTask}
                      className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-1"
                    >
                      <Plus size={10} /> 추가
                    </button>
                  </div>
                  
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {formData.strategy.keyTasks.map((t, index) => (
                      <div key={index} className="flex items-center gap-1.5">
                        <span className="text-neutral-400 text-xs font-bold w-4">{index + 1}</span>
                        <input 
                          type="text"
                          value={t}
                          onChange={(e) => handleKeyTaskChange(index, e.target.value)}
                          className="flex-1 p-1.5 border border-neutral-200 rounded text-xs bg-white text-neutral-700"
                          placeholder="주요 핵심 과제 키워드"
                        />
                        <button 
                          onClick={() => handleRemoveKeyTask(index)}
                          className="text-neutral-400 hover:text-rose-500 p-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 세부실천방안 배열 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-neutral-700">세부 방안 (Action Items)</label>
                    <button 
                      onClick={handleAddActionItem}
                      className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-1"
                    >
                      <Plus size={10} /> 추가
                    </button>
                  </div>
                  
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {formData.strategy.actionItems.map((ai, index) => (
                      <div key={index} className="flex items-center gap-1.5">
                        <span className="text-neutral-400 text-xs font-bold w-4">{index + 1}</span>
                        <input 
                          type="text"
                          value={ai}
                          onChange={(e) => handleActionItemChange(index, e.target.value)}
                          className="flex-1 p-1.5 border border-neutral-200 rounded text-xs bg-white text-neutral-700"
                          placeholder="수치화된 구체적 실천 과제"
                        />
                        <button 
                          onClick={() => handleRemoveActionItem(index)}
                          className="text-neutral-400 hover:text-rose-500 p-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* 익월(7월) Lever pool 설정 테이블 */}
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
              <div className="p-4 bg-neutral-50 border-b border-neutral-100 flex justify-between items-center">
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-indigo-600 rounded"></span>
                  섹션 5. 익월 (7월) Lever pool 가동 계획 수기 기획
                </span>
                <span className="text-[10px] text-indigo-600 font-bold">도전성 / 추진난이도 연동</span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-[11px] text-neutral-600 font-bold animate-pulse">
                      <th className="p-3 w-12">순번</th>
                      <th className="p-3 w-28 bg-amber-50 text-amber-950">Lever 중분류</th>
                      <th className="p-3 w-1/3 bg-amber-50 text-amber-950">과제 및 구체적 활동내용</th>
                      <th className="p-3 bg-amber-50 text-amber-950">정량적 기대 목표치</th>
                      <th className="p-3 text-[10px]">출하 기대</th>
                      <th className="p-3 text-[10px]">M/S 기대</th>
                      <th className="p-3 text-[10px]">이익 기대</th>
                      <th className="p-3 w-20">난이도</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.nextMonthLeverPool.map((item, idx) => (
                      <tr key={idx} className="border-b border-neutral-100 hover:bg-neutral-50/20">
                        <td className="p-3 font-semibold text-neutral-400">{idx + 1}</td>
                        
                        {/* 중분류 */}
                        <td className="p-1 px-2 bg-amber-50/20">
                          <input 
                            type="text"
                            value={item.subCategory}
                            onChange={(e) => handleNextLeverChange(idx, "subCategory", e.target.value)}
                            placeholder="예: 단가인상"
                            className="font-semibold text-neutral-850 w-full p-2 border border-neutral-200 bg-white rounded text-xs"
                          />
                        </td>

                        {/* 구체적 활동 내용 */}
                        <td className="p-1 px-2 bg-amber-50/20">
                          <textarea 
                            value={item.content}
                            onChange={(e) => handleNextLeverChange(idx, "content", e.target.value)}
                            placeholder="활동 계획 기술..."
                            rows={2}
                            className="w-full p-2 border border-neutral-200 bg-white rounded text-xs"
                          />
                        </td>

                        {/* 정량 목표 */}
                        <td className="p-1 px-2 bg-amber-50/20">
                          <input 
                            type="text"
                            value={item.goal}
                            onChange={(e) => handleNextLeverChange(idx, "goal", e.target.value)}
                            placeholder="달성 타겟"
                            className="w-full p-2 border border-neutral-200 bg-white rounded text-xs"
                          />
                        </td>

                        {/* 출하 기대 */}
                        <td className="p-1 px-1.5">
                          <input 
                            type="text"
                            value={item.effectShipment}
                            onChange={(e) => handleNextLeverChange(idx, "effectShipment", e.target.value)}
                            placeholder="영향"
                            className="w-full p-1.5 border border-neutral-200 bg-white rounded text-neutral-600 text-[11px]"
                          />
                        </td>

                        {/* MS 기대 */}
                        <td className="p-1 px-1.5">
                          <input 
                            type="text"
                            value={item.effectMs}
                            onChange={(e) => handleNextLeverChange(idx, "effectMs", e.target.value)}
                            placeholder="영향"
                            className="w-full p-1.5 border border-neutral-200 bg-white rounded text-neutral-600 text-[11px]"
                          />
                        </td>

                        {/* 이익 기대 */}
                        <td className="p-1 px-1.5">
                          <input 
                            type="text"
                            value={item.effectProfit}
                            onChange={(e) => handleNextLeverChange(idx, "effectProfit", e.target.value)}
                            placeholder="영향"
                            className="w-full p-1.5 border border-neutral-200 bg-white rounded text-neutral-600 text-[11px]"
                          />
                        </td>

                        {/* 난이도 */}
                        <td className="p-3">
                          <select
                            value={item.difficulty || "중"}
                            onChange={(e) => handleNextLeverChange(idx, "difficulty", e.target.value)}
                            className="w-full p-1.5 border border-neutral-200 bg-white rounded"
                          >
                            <option value="상">상</option>
                            <option value="중">중</option>
                            <option value="하">하</option>
                          </select>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: 2026 장기 과제 */}
        {activeTab === "longterm" && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 space-y-4">
              <div>
                <span className="font-bold text-neutral-800 text-sm flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-blue-600 rounded"></span>
                  섹션 6. 2026년 공장 영위 혁신 장기 이행 과제 (Long-Term Annual Tasks)
                </span>
                <p className="text-neutral-400 text-xs mt-1">안전, 노후 설비 및 상시 원가 구조 대형 현안 관리</p>
              </div>

              <div className="space-y-4">
                {formData.longTermTasks.map((task, idx) => (
                  <div key={idx} className="p-4 bg-neutral-50/50 rounded-2xl border border-neutral-100 flex flex-col md:flex-row gap-4 items-start">
                    <span className="p-1 px-2.5 rounded bg-blue-100 text-blue-700 font-bold text-xs">
                      현안 {idx + 1}
                    </span>
                    
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-neutral-400 font-bold block">이슈 및 중대 사항 (Issue)</span>
                        <textarea 
                          value={task.issue}
                          onChange={(e) => handleLongTermChange(idx, "issue", e.target.value)}
                          rows={2}
                          className="w-full p-2.5 text-xs bg-white border border-neutral-200 rounded-lg text-neutral-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] text-neutral-400 font-bold block">원 실현 가이드 / 궁극적 목표 (Goal)</span>
                        <textarea 
                          value={task.goal}
                          onChange={(e) => handleLongTermChange(idx, "goal", e.target.value)}
                          rows={2}
                          className="w-full p-2.5 text-xs bg-white border border-neutral-200 rounded-lg text-neutral-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] text-neutral-400 font-bold block">준수 이행 기간 (Timeline)</span>
                        <input 
                          type="date"
                          value={task.timeline}
                          onChange={(e) => handleLongTermChange(idx, "timeline", e.target.value)}
                          className="w-full p-2 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg text-neutral-600 font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] text-violet-600 font-bold block">진척 수시 업데이트 (Status / Progress)</span>
                        <input 
                          type="text"
                          value={task.progress}
                          onChange={(e) => handleLongTermChange(idx, "progress", e.target.value)}
                          className="w-full p-2 py-1.5 text-xs bg-white border border-violet-200 rounded-lg text-violet-950 font-medium"
                          placeholder="가장 최근 진행사항 간략 기입"
                        />
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ReportData, PerformanceRow, VolumeRow, MsRow, UnitPriceRow, LeverItem } from "../types";
import { BRANCH_LIST } from "../data/mockData";
import { 
  Building2, 
  FileSpreadsheet, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Download, 
  Eye, 
  ArrowRight,
  TrendingUp,
  Search,
  Filter,
  RefreshCw,
  X,
  FileText
} from "lucide-react";
import * as XLSX from "xlsx";

interface DashboardProps {
  reports: Record<string, ReportData>;
  onSelectBranch: (branchId: string) => void;
  onRefreshData: () => void;
  onPreviewReport: (report: ReportData) => void;
}

export default function Dashboard({ reports, onSelectBranch, onRefreshData, onPreviewReport }: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "submitted" | "inprogress" | "notstarted">("all");
  
  const branchesOnly = BRANCH_LIST.filter(b => !b.isManager);
  const totalCount = branchesOnly.length;
  
  // 상태별 집계
  const submittedReports = Object.values(reports).filter(r => r.isSubmitted);
  const submittedCount = submittedReports.length;
  
  const inprogressReports = Object.values(reports).filter(r => !r.isSubmitted && r.writeProgress > 0);
  const inprogressCount = inprogressReports.length;
  
  const notstartedCount = totalCount - submittedCount - inprogressCount;
  const submissionRate = totalCount > 0 ? Math.round((submittedCount / totalCount) * 100) : 0;
  
  // 평균 작성률
  const avgProgress = totalCount > 0 
    ? Math.round(Object.values(reports).reduce((sum, r) => sum + (r.isSubmitted ? 100 : r.writeProgress), 0) / totalCount) 
    : 0;

  // 사업장 필터링 및 검색
  const filteredBranches = branchesOnly.filter(b => {
    const report = reports[b.id] || { isSubmitted: false, writeProgress: 0 };
    const matchesSearch = b.name.includes(searchTerm);
    
    let matchesStatus = true;
    if (filterStatus === "submitted") {
      matchesStatus = report.isSubmitted;
    } else if (filterStatus === "inprogress") {
      matchesStatus = !report.isSubmitted && report.writeProgress > 0;
    } else if (filterStatus === "notstarted") {
      matchesStatus = !report.isSubmitted && report.writeProgress === 0;
    }
    
    return matchesSearch && matchesStatus;
  });

  // 1개의 대형 엑셀 파일 다운로드 (전체 사업장별 개별 시트 자동 취합)
  const downloadMergedExcel = () => {
    const wb = XLSX.utils.book_new();

    // 1. 커버 (대시보드 취합 현황) 시트 생성
    const summaryData = [
      ["월 단위 전략회의자료 취합 보고서 (마스터본)"],
      [`출력 일시: ${new Date().toLocaleString()}`],
      ["제작 팀: AI사관학교"],
      [],
      ["[취합 요약 통계]"],
      ["총 사업장 수", `${totalCount}개`],
      ["제출 완료", `${submittedCount}개`],
      ["작성 진행중", `${inprogressCount}개`],
      ["미수립/미제출", `${notstartedCount}개`],
      ["취합 집계율", `${submissionRate}%`],
      ["전체 평균 작성 진행률", `${avgProgress}%`],
      [],
      ["[사업장별 제출 상세]"],
      ["사업장명", "제출 여부", "작성률(%)", "제출 시간", "제출자"]
    ];

    branchesOnly.forEach(b => {
      const r = reports[b.id];
      summaryData.push([
        b.name,
        r?.isSubmitted ? "제출완료" : r?.writeProgress > 0 ? "작성 중" : "미제출",
        r?.isSubmitted ? "100%" : `${r?.writeProgress || 0}%`,
        r?.submittedAt || "-",
        r?.submittedBy || "-"
      ]);
    });

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "종합 현황 대시보드");

    // 2. 23개 각 사업장별 탭 개별 시트 추가
    branchesOnly.forEach(b => {
      const r = reports[b.id];
      if (!r) return;

      const sheetRows: any[][] = [
        [`[${b.name}] 2026년 6월 전략회의 보고자료`],
        [`제출 상태: ${r.isSubmitted ? "제출 완료" : "미제출 (임시저장)"} (진행률: ${r.isSubmitted ? 100 : r.writeProgress}%)`],
        [`제출 일시: ${r.submittedAt || "-"} | 제출자: ${r.submittedBy || "-"}`],
        [],
        ["1. 주요 경영지표 실적 및 목표"],
        ["구분", "전년동월", "전월실적", "사업계획", "월 목표", "당월실적(%)", "익월(전년동월)", "익월(사업계획)", "익월(월목표)", "익월예상실적(%)", "미래(전년동월)", "미래(사업계획)", "미래목표달성률(%)"]
      ];

      // 주요실적 바인딩
      r.performanceTable.forEach(row => {
        sheetRows.push([
          row.category,
          row.prevYearMonth,
          row.prevMonth,
          row.businessPlan,
          row.monthGoal,
          row.actualRate,
          row.forecastNextMonthPrevYear,
          row.forecastNextMonthPlan,
          row.forecastNextMonthGoal,
          row.forecastNextMonthRate,
          row.targetFuturePrevYear,
          row.targetFuturePlan,
          row.targetFutureGoalRate
        ]);
      });

      sheetRows.push([], ["2. 물동량 현황 (톤)"]);
      sheetRows.push(["구분", "전월실적", "당월실적", "전월비(%)", "익월계획", "당월비(%)"]);
      r.volumeTable.forEach(row => {
        sheetRows.push([
          row.segment,
          row.prevMonth,
          row.currMonth,
          row.prevMonthDiff ? `${row.prevMonthDiff}%` : "-",
          row.nextMonth,
          row.currMonthDiff ? `${row.currMonthDiff}%` : "-"
        ]);
      });

      sheetRows.push([], ["3. 시장점유율 (M/S %)"]);
      sheetRows.push(["구분", "25년누적", "26년누적", "최고치", "최저치", "당월예상", "익월목표"]);
      r.msTable.forEach(row => {
        sheetRows.push([
          row.segment,
          row.cum2025,
          row.cum2026,
          row.highest,
          row.lowest,
          row.forecastNextMonth,
          row.targetFuture
        ]);
      });

      sheetRows.push([], ["4. 군별 판매단가 현황 (원/㎡)"]);
      sheetRows.push(["구분", "25년누적", "26년누적", "전월실적", "당월예상", "익월목표"]);
      r.unitPriceTable.forEach(row => {
        sheetRows.push([
          row.segment,
          row.cum2025,
          row.cum2026,
          row.prevMonth,
          row.forecastNextMonth,
          row.targetFuture
        ]);
      });

      sheetRows.push([], ["5. 전월(5월) Lever pool 실적 및 추진 결과"]);
      sheetRows.push(["순번", "중분류", "과제 및 활동내용", "정량 목표", "추진 현황", "실제 결과", "출하 기여", "M/S 기여", "이익 기여", "난이도", "최종등급"]);
      r.prevMonthLeverPool.forEach((item, idx) => {
        sheetRows.push([
          idx + 1,
          item.subCategory,
          item.content,
          item.goal,
          item.status,
          item.result,
          item.effectShipment,
          item.effectMs,
          item.effectProfit,
          item.difficulty || "-",
          item.grade
        ]);
      });

      sheetRows.push([], ["6. 당월(6월) Lever pool 실행 및 현 상태"]);
      sheetRows.push(["순번", "중분류", "과제 및 활동내용", "정량 목표", "추진 현황", "최제 결과", "출하 예상", "M/S 예상", "이익 예상", "난이도", "달성등급"]);
      r.currMonthLeverPool.forEach((item, idx) => {
        sheetRows.push([
          idx + 1,
          item.subCategory,
          item.content,
          item.goal,
          item.status,
          item.result,
          item.effectShipment,
          item.effectMs,
          item.effectProfit,
          item.difficulty || "-",
          item.grade
        ]);
      });

      sheetRows.push([], ["7. 익월(7월) 전략 설정"]);
      sheetRows.push(["한줄전략 (핵심 캐치프레이즈)"]);
      sheetRows.push([r.strategy.shortPhrase]);
      sheetRows.push([]);
      
      sheetRows.push(["중점관리사항 (Key Tasks)"]);
      r.strategy.keyTasks.forEach((kt, idx) => sheetRows.push([`${idx + 1}. ${kt}`]));
      sheetRows.push([]);

      sheetRows.push(["세부 실천 방안 (Action Items)"]);
      r.strategy.actionItems.forEach((ai, idx) => sheetRows.push([`${idx + 1}. ${ai}`]));
      sheetRows.push([]);

      sheetRows.push(["시장 상황 전망 및 환경 요인"]);
      sheetRows.push(["기회 요인: ", r.opportunities]);
      sheetRows.push(["위기 요인: ", r.crises]);
      sheetRows.push([]);

      sheetRows.push(["8. 익월(7월) Lever pool 실행 계획"]);
      sheetRows.push(["순번", "중분류", "과제 및 활동내용", "정량 목표", "추진 현황", "출하 기대", "M/S 기대", "이익 기대", "난이도", "연계등급"]);
      r.nextMonthLeverPool.forEach((item, idx) => {
        sheetRows.push([
          idx + 1,
          item.subCategory,
          item.content,
          item.goal,
          item.status,
          item.result,
          item.effectShipment,
          item.effectMs,
          item.effectProfit,
          item.difficulty || "-",
          item.grade
        ]);
      });

      sheetRows.push([], ["9. 2026 장기 연간 공장 혁신 과제"]);
      sheetRows.push(["순번", "핵심 이슈사항", "궁극적 목표", "목표 기한", "진척 업데이트"]);
      r.longTermTasks.forEach((item, idx) => {
        sheetRows.push([
          idx + 1,
          item.issue,
          item.goal,
          item.timeline,
          item.progress
        ]);
      });

      const wsBranch = XLSX.utils.aoa_to_sheet(sheetRows);
      XLSX.utils.book_append_sheet(wb, wsBranch, `${b.name} 사업장`);
    });

    XLSX.writeFile(wb, `2026년_06월_전체사업장_전략회의자료_통합마스터.xlsx`);
  };

  return (
    <div className="space-y-6" id="dashboard-tab">
      {/* 최상단 타이틀 & 엑셀 원클릭 요약 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-neutral-100">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 mb-2">
            <Building2 size={13} />
            본사 사업관리팀 관제 인터페이스
          </span>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">전체 사업장 취합현황 대시보드</h1>
          <p className="text-neutral-500 text-sm mt-1">23개 전국 사업장의 월간 경영 성과 자료 제출 및 실시간 진행현황을 모니터링합니다.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button 
            id="refresh-btn"
            onClick={onRefreshData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 bg-white hover:bg-neutral-50 active:scale-95 transition text-sm font-medium"
          >
            <RefreshCw size={16} />
            새로고침
          </button>
          
          <button 
            id="excel-download-btn"
            onClick={downloadMergedExcel}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition text-sm font-semibold shadow-md shadow-emerald-500/10"
          >
            <FileSpreadsheet size={16} />
            통합 엑셀 원클릭 다운로드
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* 요약 카드 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 요약 1 */}
        <div id="card-stats-1" className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-xs text-neutral-400 font-medium">전체 대상 사업장</p>
            <h3 className="text-xl font-bold text-neutral-900 mt-0.5">{totalCount}개 지점</h3>
            <p className="text-xs text-neutral-500 mt-1">사업관리팀 별도 관리</p>
          </div>
        </div>

        {/* 요약 2 */}
        <div id="card-stats-2" className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-xs text-neutral-400 font-medium">보고서 제출 완료</p>
            <h3 className="text-xl font-bold text-neutral-900 mt-0.5">{submittedCount}개 사업장</h3>
            <div className="flex items-center gap-1.5 mt-1 text-emerald-600 text-xs font-semibold">
              <TrendingUp size={12} />
              <span>제출율 {submissionRate}%</span>
            </div>
          </div>
        </div>

        {/* 요약 3 */}
        <div id="card-stats-3" className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-xl">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs text-neutral-400 font-medium">임시저장 및 작성 중</p>
            <h3 className="text-xl font-bold text-neutral-900 mt-0.5">{inprogressCount}개 사업장</h3>
            <p className="text-xs text-neutral-500 mt-1">평균 진행률 {avgProgress}%</p>
          </div>
        </div>

        {/* 요약 4 */}
        <div id="card-stats-4" className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-rose-50 text-rose-500 rounded-xl">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-xs text-neutral-400 font-medium">자료 수립 대기(미시작)</p>
            <h3 className="text-xl font-bold text-neutral-900 mt-0.5">{notstartedCount}개 사업장</h3>
            <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
              <span>제출 마감 준수 요망</span>
            </p>
          </div>
        </div>
      </div>

      {/* 필터링 및 리스트 탐색 섹션 */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
        {/* 컨트롤 헤더 */}
        <div className="p-5 border-b border-neutral-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-neutral-50/50">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-neutral-400" />
            <h4 className="font-semibold text-neutral-900 text-sm">사업장 제출 리스트 필터링</h4>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* 검색어 */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="사업장명 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-9 pr-3 py-1.5 bg-white text-xs text-neutral-800 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={13} />
            </div>

            {/* 상태 칩 필터 */}
            <div className="flex bg-neutral-100 p-1 rounded-xl text-xs">
              <button 
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-1 rounded-lg font-medium transition ${filterStatus === "all" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
              >
                전체 ({totalCount})
              </button>
              <button 
                onClick={() => setFilterStatus("submitted")}
                className={`px-3 py-1 rounded-lg font-medium transition ${filterStatus === "submitted" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
              >
                제출 ({submittedCount})
              </button>
              <button 
                onClick={() => setFilterStatus("inprogress")}
                className={`px-3 py-1 rounded-lg font-medium transition ${filterStatus === "inprogress" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
              >
                작성중 ({inprogressCount})
              </button>
              <button 
                onClick={() => setFilterStatus("notstarted")}
                className={`px-3 py-1 rounded-lg font-medium transition ${filterStatus === "notstarted" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
              >
                미시작 ({notstartedCount})
              </button>
            </div>
          </div>
        </div>

        {/* 메인 사업장 그리드 */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredBranches.map(branch => {
              const report = reports[branch.id];
              const isSubmitted = report?.isSubmitted;
              const progress = isSubmitted ? 100 : (report?.writeProgress || 0);
              
              // 배지 및 테두리 컬러 설정
              let borderClass = "border-neutral-200 hover:border-neutral-300";
              let statusText = "미작성";
              let statusBg = "bg-neutral-50 text-neutral-500";
              
              if (isSubmitted) {
                borderClass = "border-emerald-200 hover:border-emerald-300 bg-emerald-50/10";
                statusText = "제출완료";
                statusBg = "bg-emerald-50 text-emerald-700 border border-emerald-100";
              } else if (progress > 0) {
                borderClass = "border-amber-200 hover:border-amber-300 bg-amber-50/10";
                statusText = `작성중 (${progress}%)`;
                statusBg = "bg-amber-50 text-amber-700 border border-amber-100";
              } else {
                borderClass = "border-rose-100 hover:border-rose-200 bg-rose-50/5";
                statusText = "미제출";
                statusBg = "bg-rose-50 text-rose-700 border border-rose-100/50";
              }

              return (
                <div 
                  key={branch.id}
                  id={`branch-card-${branch.id}`}
                  className={`flex flex-col justify-between p-5 rounded-2xl border ${borderClass} transition-all duration-200 group`}
                >
                  <div>
                    {/* 상단 헤더 */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2.5 rounded-xl ${isSubmitted ? "bg-emerald-500/10 text-emerald-600" : "bg-neutral-100 text-neutral-600"} group-hover:scale-110 transition duration-300`}>
                          <Building2 size={16} />
                        </div>
                        <div>
                          <h5 className="font-bold text-neutral-800 text-sm">{branch.name} 사업장</h5>
                          <p className="text-neutral-400 text-[11px] mt-0.5">2026년 6월 회의자료</p>
                        </div>
                      </div>
                      
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBg}`}>
                        {statusText}
                      </span>
                    </div>

                    {/* 진행률 게이지 바 */}
                    <div className="mt-5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-neutral-400 font-medium">콘텐츠 완결도</span>
                        <span className="text-neutral-700 font-bold">{progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            isSubmitted ? "bg-emerald-500" : progress > 50 ? "bg-amber-500" : "bg-neutral-400"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    {/* 제출 기명 확인 */}
                    <div className="mt-4 pt-4 border-t border-dotted border-neutral-100 text-[11px] text-neutral-400">
                      {isSubmitted ? (
                        <div className="space-y-0.5">
                          <p>제출시간: <span className="text-neutral-600 font-medium">{report.submittedAt}</span></p>
                          <p>기명결재: <span className="text-neutral-600 font-medium">{report.submittedBy}</span></p>
                        </div>
                      ) : progress > 0 ? (
                        <p className="italic text-neutral-400">작업 이력 있음 (마지막 단계 미완)</p>
                      ) : (
                        <p className="text-rose-400">당월 입력된 변경 사항 없음</p>
                      )}
                    </div>
                  </div>

                  {/* 하단 액션 버튼들 */}
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                      id={`preview-btn-${branch.id}`}
                      onClick={() => onPreviewReport(report)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-neutral-200 hover:border-neutral-300 text-neutral-700 font-medium text-xs bg-white active:scale-95 transition"
                    >
                      <Eye size={12} />
                      자료 보기
                    </button>
                    
                    <button
                      id={`edit-btn-${branch.id}`}
                      onClick={() => onSelectBranch(branch.id)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-semibold text-xs active:scale-95 transition text-white ${
                        isSubmitted 
                        ? "bg-neutral-800 hover:bg-neutral-900" 
                        : "bg-blue-600 hover:bg-blue-700"
                      }`}
                    >
                      <span>{isSubmitted ? "자료 검토" : "작성 대행"}</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredBranches.length === 0 && (
              <div className="col-span-full py-12 flex flex-col items-center justify-center text-center">
                <FileText className="text-neutral-300 mb-3" size={48} />
                <p className="text-neutral-800 font-bold">조건에 매칭되는 사업장이 없습니다.</p>
                <p className="text-neutral-400 text-xs mt-1">검색어를 수정하거나 다른 탭을 클릭해보세요.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

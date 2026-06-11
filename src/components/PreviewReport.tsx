/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ReportData } from "../types";
import { 
  X, 
  Building2, 
  CheckCircle2, 
  Printer, 
  TrendingUp, 
  FileText, 
  Calendar,
  AlertTriangle,
  Flame,
  Award
} from "lucide-react";

interface PreviewReportProps {
  report: ReportData;
  onClose: () => void;
}

export default function PreviewReport({ report, onClose }: PreviewReportProps) {
  // 인쇄하기 기능 지원
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-50 flex justify-center items-start overflow-y-auto p-4 md:p-8" id="preview-report-modal">
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border border-neutral-100 overflow-hidden my-4 relative animate-in fade-in-50 zoom-in-95 duration-200">
        
        {/* 상단 액션 바 (스크롤 고정) */}
        <div className="sticky top-0 bg-neutral-900 text-white p-4 px-6 flex items-center justify-between z-10 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-500 rounded-lg text-white">
              <FileText size={16} />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-tight">{report.branchName} 지점 6월 전략회의 마스터자료</h3>
              <p className="text-[10px] text-neutral-400 mt-0.5">실재 원결 분석 및 익월 세밀 전략 구성본</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-bold transition active:scale-95 text-neutral-200"
            >
              <Printer size={12} />
              인쇄/PDF 저장
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition"
              title="닫기"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* 인쇄 대상 보고서 메인 영역 */}
        <div className="p-8 space-y-8 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible" id="printable-report-area">
          
          {/* 공식 보고서 헤더 */}
          <div className="text-center space-y-2 border-b-2 border-neutral-800 pb-6">
            <p className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Confidential &amp; Strategic Executive Summary</p>
            <h1 className="text-3xl font-extrabold text-neutral-950 font-serif tracking-tight">
              {report.branchName} 사업장 월간 경영 성과 및 전략회의 보고서
            </h1>
            <div className="flex items-center justify-center gap-6 text-xs text-neutral-500 font-medium">
              <div className="flex items-center gap-1">
                <Calendar size={13} />
                <span>대상 년월: {report.year}년 06월</span>
              </div>
              <div className="flex items-center gap-1">
                <Building2 size={13} />
                <span>관제 지점: {report.branchName} 공장</span>
              </div>
              <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                <CheckCircle2 size={13} />
                <span>제출 검토 완료: {report.isSubmitted ? "예(기명 결재 서명필)" : "아니오(임시저장)"}</span>
              </div>
            </div>
          </div>

          {/* 메타 요약 */}
          <div className="grid grid-cols-3 gap-4 border border-neutral-100 bg-neutral-50/50 p-4 rounded-2xl text-xs">
            <div>
              <p className="text-neutral-400 font-bold">보고 기명인</p>
              <p className="text-neutral-900 font-bold mt-1 text-sm">{report.submittedBy || `${report.branchName} 공장보고팀`}</p>
            </div>
            <div>
              <p className="text-neutral-400 font-bold">제출 시각 국문</p>
              <p className="text-neutral-900 font-bold mt-1 text-sm">{report.submittedAt || "미제출 (기안 진행중)"}</p>
            </div>
            <div>
              <p className="text-neutral-400 font-bold">보고 전략 기획팀</p>
              <p className="text-indigo-600 font-bold mt-1 text-sm">팀: AI사관학교</p>
            </div>
          </div>

          {/* 1. 경영 지표 종합 성과 */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-neutral-900 border-l-4 border-neutral-900 pl-2">
              1. 주요 경영지표 실적 및 전망 목표현황
            </h2>
            <div className="border border-neutral-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-neutral-100 font-bold text-neutral-700 border-b border-neutral-200">
                    <th className="p-2.5">구분 축</th>
                    <th className="p-2.5">전년동월</th>
                    <th className="p-2.5">전월실적</th>
                    <th className="p-2.5">사업계획</th>
                    <th className="p-2.5">월 목표</th>
                    <th className="p-2.5">당월실적(%)</th>
                    <th className="p-2.5 bg-neutral-200/50">6월예상실적(%)</th>
                    <th className="p-2.5 bg-blue-100/30">7월월목표(%)</th>
                  </tr>
                </thead>
                <tbody>
                  {report.performanceTable.map((row, idx) => (
                    <tr key={idx} className="border-b border-neutral-150 hover:bg-neutral-50/40">
                      <td className="p-2.5 font-bold text-neutral-800">{row.category}</td>
                      <td className="p-2.5 font-mono text-neutral-600">{row.prevYearMonth.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-neutral-600">{row.prevMonth.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-neutral-600">{row.businessPlan.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-neutral-600">{row.monthGoal.toLocaleString()}</td>
                      <td className="p-2.5 font-extrabold text-indigo-600 font-mono">{row.actualRate}%</td>
                      <td className="p-2.5 font-bold text-neutral-900 bg-neutral-200/20 font-mono">
                        {row.forecastNextMonthRate > 0 ? `${row.forecastNextMonthRate}%` : "설정 대기"}
                      </td>
                      <td className="p-2.5 font-bold text-blue-700 bg-blue-50/20 font-mono">
                        {row.targetFutureGoalRate > 0 ? `${row.targetFutureGoalRate}%` : "설정 대기"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. 내실 물동량 및 M/S 검토 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-neutral-800 border-l-3 border-neutral-700 pl-2">
                1-1. 물동량 수급 흐름 (톤단위)
              </h3>
              <div className="border border-neutral-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="bg-neutral-50 font-bold text-neutral-600 border-b border-neutral-200">
                      <th className="p-2">품종</th>
                      <th className="p-2">전월성량</th>
                      <th className="p-2">당월실적</th>
                      <th className="p-2">전월비</th>
                      <th className="p-2">익월계계</th>
                      <th className="p-2">당월비</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.volumeTable.map((row, i) => (
                      <tr key={i} className={`border-b border-neutral-100 ${row.segment === "소계" ? "bg-neutral-50 font-bold" : ""}`}>
                        <td className="p-2 font-medium">{row.segment}</td>
                        <td className="p-2 font-mono">{row.prevMonth.toLocaleString()}</td>
                        <td className="p-2 font-mono font-semibold">{row.currMonth > 0 ? row.currMonth.toLocaleString() : "-"}</td>
                        <td className="p-2 font-mono text-blue-600">{row.prevMonthDiff ? `${row.prevMonthDiff}%` : "-"}</td>
                        <td className="p-2 font-mono font-semibold">{row.nextMonth > 0 ? row.nextMonth.toLocaleString() : "-"}</td>
                        <td className="p-2 font-mono text-blue-600">{row.currMonthDiff ? `${row.currMonthDiff}%` : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-neutral-800 border-l-3 border-neutral-700 pl-2">
                1-2. 지역 장악 시장 점유 지표 (M/S %)
              </h3>
              <div className="border border-neutral-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="bg-neutral-50 font-bold text-neutral-600 border-b border-neutral-200">
                      <th className="p-2">군별</th>
                      <th className="p-2">25년누적</th>
                      <th className="p-2">26년누적</th>
                      <th className="p-2">최고 / 최저</th>
                      <th className="p-2">6월예상</th>
                      <th className="p-2">7월목표</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.msTable.map((row, idx) => (
                      <tr key={idx} className="border-b border-neutral-100">
                        <td className="p-2 font-medium">{row.segment}</td>
                        <td className="p-2 font-mono text-neutral-500">{row.cum2025}%</td>
                        <td className="p-2 font-mono">{row.cum2026}%</td>
                        <td className="p-2 font-mono text-neutral-400">{row.highest}% / {row.lowest}%</td>
                        <td className="p-2 font-mono font-semibold text-indigo-700">{row.forecastNextMonth > 0 ? `${row.forecastNextMonth}%` : "-"}</td>
                        <td className="p-2 font-mono font-semibold text-blue-700">{row.targetFuture > 0 ? `${row.targetFuture}%` : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* 3. 전월(5월) 및 당월 Lever pool 결과 */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 border-l-4 border-neutral-900 pl-2">
              2. 전월(5월) 및 당월(6월) Lever pool 실행과 가동 평가 성적
            </h2>

            {/* 5월 결과 수치 */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-neutral-700">● 5월 개선 Lever 최종 수혜 결과</p>
              <div className="border border-neutral-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="bg-neutral-50 font-bold border-b border-neutral-200 text-neutral-600">
                      <th className="p-2 w-28">중분류</th>
                      <th className="p-2 w-1/3">과제 구체 활동내용</th>
                      <th className="p-2">원 계획목표</th>
                      <th className="p-2 text-emerald-800">최종 결과성과</th>
                      <th className="p-2">이익 기여</th>
                      <th className="p-2">등급</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.prevMonthLeverPool.map((item, id) => (
                      <tr key={id} className="border-b border-neutral-100">
                        <td className="p-2 font-semibold">{item.subCategory}</td>
                        <td className="p-2 text-neutral-600">{item.content}</td>
                        <td className="p-2 text-neutral-500">{item.goal}</td>
                        <td className="p-2 font-bold text-emerald-800">{item.result || "-"}</td>
                        <td className="p-2 font-mono font-semibold text-neutral-700">{item.effectProfit}</td>
                        <td className="p-2 font-bold text-indigo-700">{item.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 6월 진척 사항 */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-neutral-700">● 6월 개선 Lever 이행 진척 실시간 현황</p>
              <div className="border border-neutral-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="bg-neutral-50 font-bold border-b border-neutral-200 text-neutral-600">
                      <th className="p-2 w-28">중분류</th>
                      <th className="p-2 w-1/3">과제 구체 활동내용</th>
                      <th className="p-2">원 계획목표</th>
                      <th className="p-2">현재 추진진도</th>
                      <th className="p-2 text-amber-900">당월 수집 이행결과</th>
                      <th className="p-2">현 지점 등급</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.currMonthLeverPool.map((item, id) => (
                      <tr key={id} className="border-b border-neutral-100">
                        <td className="p-2 font-semibold">{item.subCategory}</td>
                        <td className="p-2 text-neutral-600">{item.content}</td>
                        <td className="p-2 text-neutral-500">{item.goal}</td>
                        <td className="p-2">
                          <span className="px-1.5 py-0.5 bg-neutral-100 text-neutral-750 font-semibold rounded">
                            {item.status}
                          </span>
                        </td>
                        <td className="p-2 font-semibold text-amber-900 bg-amber-50/10">{item.result || "관찰 중/미기입"}</td>
                        <td className="p-2 font-bold text-blue-600">{item.grade || "결정전"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* 4. 익월(7월) 시장전망 및 한줄 핵심 전략 마스터 */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 border-l-4 border-neutral-900 pl-2">
              3. 익월(7월) 시장 기회/위기 정밀 전략수립 및 현장 활동 계획
            </h2>

            {/* 환경전망 */}
            <div className="grid grid-cols-2 gap-4 text-[11px]">
              <div className="border border-neutral-200 rounded-xl p-4 bg-emerald-50/5 space-y-1.5">
                <span className="font-bold text-emerald-700 flex items-center gap-1.5 text-xs">
                  <TrendingUp size={13} /> 기회 요인 (Opportunities)
                </span>
                <p className="text-neutral-700 leading-relaxed">{report.opportunities || "입력된 호재 전재 사항이 발생하지 않았습니다."}</p>
              </div>
              <div className="border border-neutral-200 rounded-xl p-4 bg-rose-50/5 space-y-1.5">
                <span className="font-bold text-rose-700 flex items-center gap-1.5 text-xs">
                  <AlertTriangle size={13} strokeWidth={2.5} /> 위기 요인 및 경쟁사 동향 (Threats & Crises)
                </span>
                <p className="text-neutral-700 leading-relaxed">{report.crises || "입력된 원가 위협 및 위기 사항이 발생하지 않았습니다."}</p>
              </div>
            </div>

            {/* 한줄전략 및 실천전략 카드 */}
            <div className="border border-indigo-150 bg-indigo-50/10 rounded-2xl p-6 space-y-4">
              <div className="text-center space-y-1">
                <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">
                  지점 정예 전략 캐치프레이즈 (Short-term Core Phrase)
                </span>
                <p className="text-lg font-black text-indigo-950 mt-1">
                  &ldquo;{report.strategy.shortPhrase}&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs pt-2">
                <div className="space-y-2">
                  <span className="font-bold text-neutral-800 block">■ 핵심 중점 추진 궤도 (Key Tasks)</span>
                  <ul className="space-y-1.5 pl-4 list-decimal text-neutral-600">
                    {report.strategy.keyTasks.map((t, i) => (
                      <li key={i} className="font-medium">{t}</li>
                    ))}
                    {report.strategy.keyTasks.length === 0 && <li className="text-neutral-400 font-normal">등록된 중점 관리 목표가 전월 대비 부재합니다.</li>}
                  </ul>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-neutral-800 block">■ 실질적 세부 수행방안 (Action Items)</span>
                  <ul className="space-y-1.5 pl-4 list-disc text-neutral-600">
                    {report.strategy.actionItems.map((ai, i) => (
                      <li key={i} className="font-medium">{ai}</li>
                    ))}
                    {report.strategy.actionItems.length === 0 && <li className="text-neutral-400 font-normal">등록된 세부 실천 방안이 마련되지 않았습니다.</li>}
                  </ul>
                </div>
              </div>
            </div>

            {/* 7월 레버풀 구동계획 */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-neutral-700">● 7월 연계 실행 예정 Lever pool 목록</p>
              <div className="border border-neutral-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[10px]">
                  <thead>
                    <tr className="bg-neutral-50 font-bold border-b border-neutral-200 text-neutral-600">
                      <th className="p-2 w-28">Lever 분류</th>
                      <th className="p-2 w-1/3">과제 및 의도 활동내용</th>
                      <th className="p-2">정량 기대 목표값</th>
                      <th className="p-2">출하 기대치</th>
                      <th className="p-2">이익 기여</th>
                      <th className="p-2">달성 난이도</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.nextMonthLeverPool.map((item, id) => (
                      <tr key={id} className="border-b border-neutral-100">
                        <td className="p-2 font-semibold text-neutral-800">{item.subCategory || "지정대기"}</td>
                        <td className="p-2 text-neutral-600">{item.content || "계획 수립 대기"}</td>
                        <td className="p-2 font-medium text-neutral-500">{item.goal || "-"}</td>
                        <td className="p-2 font-mono text-neutral-600">{item.effectShipment || "미산정"}</td>
                        <td className="p-2 font-mono font-bold text-neutral-700">{item.effectProfit || "미산정"}</td>
                        <td className="p-2 text-neutral-500 font-semibold">{item.difficulty || "중"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* 5. 2026 연간 공장 영위 영구 이슈사항 (2026 장기 과제) */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-neutral-900 border-l-4 border-neutral-900 pl-2">
              4. 2026년 공장/지점 주요 장기 궤도 이행상항 업데이트
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.longTermTasks.map((t, idx) => (
                <div key={idx} className="border border-neutral-200 p-4.5 rounded-2xl flex flex-col justify-between text-xs space-y-2">
                  <div className="space-y-1.5">
                    <span className="font-extrabold text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded">장기 Agenda {idx + 1}</span>
                    <p className="font-bold text-neutral-900 leading-normal">{t.issue}</p>
                    <p className="text-neutral-500 text-[11px]">성공 기준: <span className="font-semibold text-neutral-700">{t.goal}</span></p>
                  </div>
                  <div className="pt-2 border-t border-dashed border-neutral-150 flex items-center justify-between text-[11px] text-neutral-400">
                    <span>약정 기한: <span className="font-bold text-neutral-600 font-mono">{t.timeline}</span></span>
                    <span className="font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg border border-violet-100">
                      최근 진척: {t.progress}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 결재 도장 및 서명 란 (인쇄 시 중요) */}
          <div className="pt-12 flex justify-end gap-16 print:pt-20">
            <div className="text-center space-y-4">
              <p className="text-xs text-neutral-400 font-bold tracking-widest uppercase">지점 보고 총책임 및 공장장</p>
              <div className="w-28 h-12 border-b border-neutral-300 relative flex items-center justify-center">
                {report.isSubmitted ? (
                  <span className="text-xs font-bold text-rose-500 border border-double border-rose-500 p-1 rounded-sm rotate-12 bg-white/80 select-none shadow-sm shadow-rose-500/10">
                    {report.branchName} [서명]
                  </span>
                ) : (
                  <span className="text-[10px] text-neutral-300 italic">서명 대기</span>
                )}
              </div>
              <p className="text-xs text-neutral-500">(주) 유진에스 공장장 기명</p>
            </div>

            <div className="text-center space-y-4">
              <p className="text-xs text-neutral-400 font-bold tracking-widest uppercase">본사 전략기정 사업관리팀</p>
              <div className="w-28 h-12 border-b border-neutral-300 relative flex items-center justify-center">
                {report.isSubmitted ? (
                  <span className="text-xs font-bold text-emerald-600 border border-double border-emerald-600 p-1 rounded-sm -rotate-12 bg-white/80 select-none shadow-sm shadow-emerald-500/10 font-serif">
                    취합 [서명]
                  </span>
                ) : (
                  <span className="text-[10px] text-neutral-300">합산 대기</span>
                )}
              </div>
              <p className="text-xs text-neutral-500">(주) 유진에스 본사 결재</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

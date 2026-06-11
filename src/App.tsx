/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ReportData } from "./types";
import { 
  BRANCH_LIST, 
  LOGIN_CODES, 
  getOrInitReports, 
  saveAllReports 
} from "./data/mockData";
import Dashboard from "./components/Dashboard";
import ReportForm from "./components/ReportForm";
import PreviewReport from "./components/PreviewReport";

// Icons
import { 
  Lock, 
  Building2, 
  Calendar, 
  LogOut, 
  ShieldAlert, 
  Database, 
  Sparkles, 
  HelpCircle,
  FileSpreadsheet,
  CheckCircle,
  Clock,
  ArrowRight,
  UserCheck2,
  FileSearch,
  BookOpen
} from "lucide-react";

interface UserSession {
  id: string;
  name: string;
  isManager: boolean;
  year: number;
  month: number;
}

export default function App() {
  const [reports, setReports] = useState<Record<string, ReportData>>({});
  const [session, setSession] = useState<UserSession | null>(null);
  
  // 로그인 폼 상태
  const [selectedBranchId, setSelectedBranchId] = useState("bucheon");
  const [selectedYear, setSelectedYear] = useState(2026);
  const [selectedMonth, setSelectedMonth] = useState(6);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  
  // 관리자가 특정 사업장 보고서를 수정/대행할 때 사용하는 서브 선택 상태
  const [adminEditingBranchId, setAdminEditingBranchId] = useState<string | null>(null);
  
  // 팝업 미리보기 상태
  const [previewingReport, setPreviewingReport] = useState<ReportData | null>(null);

  // 로컬 컴퓨터 저장소와 연결 동기화
  useEffect(() => {
    const data = getOrInitReports();
    setReports(data);
  }, []);

  const handleRefreshReports = () => {
    const data = getOrInitReports();
    setReports(data);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    const targetBranch = BRANCH_LIST.find(b => b.id === selectedBranchId);
    if (!targetBranch) {
      setLoginError("유효하지 않은 소속 선택입니다.");
      return;
    }

    const correctCode = LOGIN_CODES[selectedBranchId] || "office123";
    if (password !== correctCode) {
      setLoginError("입력하신 비밀번호 코드가 일치하지 않습니다.");
      return;
    }

    // 로그인 성공 시 세션 생성
    const userSession: UserSession = {
      id: targetBranch.id,
      name: targetBranch.name,
      isManager: targetBranch.isManager,
      year: selectedYear,
      month: selectedMonth
    };

    setSession(userSession);
    setPassword("");
    setLoginError("");
  };

  const handleLogout = () => {
    setSession(null);
    setAdminEditingBranchId(null);
    setPreviewingReport(null);
  };

  // 사업장 데이터가 수정/제출되어 리프레시할 때 적용하는 콜백
  const handleReportSavedCallback = () => {
    handleRefreshReports();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-neutral-800 font-sans flex flex-col antialiased">
      
      {/* 1. 로그인되어 있지 않을 때: 접속 화면 */}
      {!session ? (
        <div className="flex-1 flex flex-col justify-center items-center p-4 py-12 md:py-24 bg-gradient-to-br from-slate-900 via-neutral-900 to-slate-800 relative overflow-hidden" id="login-layout">
          
          {/* 장식용 은은한 구체 광선 */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-95 bg-teal-500/10 rounded-full blur-3xl" />

          <div className="w-full max-w-lg z-10 space-y-6">
            
            {/* 상단 팀 로고 & 기안 타이틀 */}
            <div className="text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Sparkles size={12} />
                팀명: AI사관학교
              </span>
              <h1 className="text-3xl font-black text-white tracking-tight leading-none">
                월 단위 전략회의자료 <span className="text-blue-400 font-serif">제작 자동화</span>
              </h1>
              <p className="text-neutral-400 text-xs mt-1">엑셀 취합 수작업 업무를 대체하는 웹 인터프리터 시스템</p>
            </div>

            {/* 카드 폼 가로형태 감싸기 */}
            <div className="bg-white rounded-3xl shadow-2xl border border-neutral-100 overflow-hidden">
              {/* AS-IS -> TO-BE 정보 패널 */}
              <div className="bg-slate-50 p-5 px-6 border-b border-neutral-150 flex items-center justify-between text-xs gap-3">
                <div className="space-y-1">
                  <span className="font-extrabold text-rose-500 block">AS-IS 수작업</span>
                  <p className="text-neutral-500">2인 기준 월 10시간 취합 소요</p>
                </div>
                <div className="h-6 w-px bg-neutral-200" />
                <div className="space-y-1 text-right">
                  <span className="font-extrabold text-emerald-600 block">TO-BE 자동화</span>
                  <p className="text-neutral-500">보고율 향상 및 즉각 시트 변형</p>
                </div>
              </div>

              {/* 실제 로그인 액션 */}
              <form onSubmit={handleLogin} className="p-6 md:p-8 space-y-5" id="login-form">
                
                {/* 1. 소속 구분 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 block flex items-center gap-1.5">
                    <Building2 size={13} className="text-neutral-400" />
                    접속 소속 사업장 선택
                  </label>
                  <select
                    id="login-select-branch"
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full p-3 bg-neutral-50 hover:bg-neutral-100/50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-neutral-800 cursor-pointer"
                  >
                    {BRANCH_LIST.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} {b.isManager ? "(본사 총괄 관리자)" : "(전략 회의 작성팀)"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. 기안 대상 년월 동시 2분할 */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-500 block flex items-center gap-1.5">
                      <Calendar size={13} className="text-neutral-400" />
                      작성 년도
                    </label>
                    <select
                      id="login-select-year"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-700 cursor-pointer"
                    >
                      <option value={2025}>2025년 전략</option>
                      <option value={2026}>2026년 전략</option>
                      <option value={2027}>2027년 전략</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-500 block flex items-center gap-1.5">
                      <Calendar size={13} className="text-neutral-400" />
                      대상 월
                    </label>
                    <select
                      id="login-select-month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                      className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-700 cursor-pointer"
                    >
                      {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                        <option key={m} value={m}>{m}월 회의자료</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. 승인 패스워드 */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-neutral-500 flex items-center gap-1.5">
                      <Lock size={13} className="text-neutral-400" />
                      비밀번호 확인용 코드
                    </label>
                    <span className="text-[10px] text-neutral-400">보안 등급 유지</span>
                  </div>
                  <input
                    id="login-password-input"
                    type="password"
                    placeholder="비밀번호 입력..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                    required
                  />
                </div>

                {/* 에러 피드백 */}
                {loginError && (
                  <div className="p-3 bg-rose-50 text-rose-700 rounded-xl text-xs flex items-center gap-1.5 border border-rose-100">
                    <ShieldAlert size={14} className="shrink-0" />
                    <span className="font-medium">{loginError}</span>
                  </div>
                )}

                {/* 가이드 도우미 가이드 박스 */}
                <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-[11px] text-amber-800 leading-relaxed space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <HelpCircle size={12} />
                    데모 접속 로그인 정보 가이드:
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    <li>사업관리팀 (관리자): 비밀번호 <code className="bg-white px-1 py-0.2 rounded border font-bold">admin123</code></li>
                    <li>23개 일반 사업장 (부천, 강서 등): 비밀번호 <code className="bg-white px-1 py-0.2 rounded border font-bold">office123</code></li>
                  </ul>
                </div>

                {/* 로그인 기안 전송 단추 */}
                <button
                  id="login-submit-btn"
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-98 transition rounded-2xl text-white font-bold text-sm shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2"
                >
                  권한 인증 후 시스템 접속
                  <ArrowRight size={14} />
                </button>

              </form>
            </div>

            {/* 비기능적 하단 카피 및 사내 보안 문구 */}
            <div className="text-center text-neutral-500 text-[10px] space-y-1">
              <p>본 포털은 오직 사내망 내 PC 전용 브라우저 전송을 지원합니다.</p>
              <p className="font-bold text-neutral-400">© 2026 (주) 유진에스 계열사 통합망 보안 모듈 가설</p>
            </div>

          </div>
        </div>
      ) : (
        
        // 2. 로그인 완료 후: 메인 관리 시스템 화면
        <div className="flex-1 flex flex-col" id="app-workspace">
          
          {/* 상단 글로벌 유틸리티 네비바 */}
          <header className="bg-slate-900 text-white min-h-[64px] flex items-center border-b border-slate-800 px-6 justify-between shrink-0">
            
            {/* 좌측 로고 명의 */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl text-white font-black text-xs shadow-md shadow-blue-500/10">
                <Database size={16} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm tracking-tight">전략보고 자동화 시스템</span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 font-bold px-1.5 py-0.2 rounded border border-blue-500/20">v1.2</span>
                </div>
                <p className="text-[10px] text-neutral-400">마스터 시트 취합 및 월간 보고서 조율 포털  |  팀: AI사관학교</p>
              </div>
            </div>

            {/* 우측 로그인 멤버 확인 프로필 및 로그아웃 */}
            <div className="flex items-center gap-4 text-xs">
              
              <div className="hidden md:flex items-center gap-2 bg-slate-800 py-1.5 px-3 rounded-xl border border-slate-700">
                <UserCheck2 size={13} className="text-blue-400" />
                <span className="text-slate-300">
                  접속자: <span className="text-white font-bold">{session.name}</span> 
                  {session.isManager ? " (본사 관리자)" : " (사업장 운영팀)"}
                </span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300 font-mono font-bold text-[11px]">
                  {session.year}년-{session.month}월 회기자료
                </span>
              </div>

              <button
                id="logout-btn"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition"
                title="인증 세션 종료"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">접속 종료</span>
              </button>

            </div>

          </header>

          {/* 메인 관제 내용물 구역 */}
          <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
            
            {/* 2-A: 본사 관리자(사업관리팀) 뷰 */}
            {session.isManager && (
              <div className="space-y-6">
                {!adminEditingBranchId ? (
                  // 관리자 초기 화면: 전체 취합 현황판
                  <Dashboard 
                    reports={reports} 
                    onSelectBranch={(branchId) => setAdminEditingBranchId(branchId)}
                    onRefreshData={handleRefreshReports}
                    onPreviewReport={(report) => setPreviewingReport(report)}
                  />
                ) : (
                  // 관리자가 특정 사업장의 상세자료 검토 및 대행 수정을 희망할 시 폼을 가져옴
                  <div className="space-y-4">
                    <div className="bg-indigo-50 border border-indigo-100 p-3 px-4 rounded-xl text-xs text-indigo-900 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserCheck2 size={14} className="text-indigo-600" />
                        <span>본사 관리자 권한으로 <strong>[{BRANCH_LIST.find(b => b.id === adminEditingBranchId)?.name}]</strong> 사업장 전략자료를 대행 편집/리뷰 중입니다.</span>
                      </div>
                      <button 
                        onClick={() => setAdminEditingBranchId(null)}
                        className="text-xs text-indigo-700 font-bold hover:underline"
                      >
                        대행 취소하고 현황판 복귀
                      </button>
                    </div>
                    
                    <ReportForm 
                      branchId={adminEditingBranchId}
                      branchName={BRANCH_LIST.find(b => b.id === adminEditingBranchId)?.name || ""}
                      initialData={reports[adminEditingBranchId]}
                      onBack={() => setAdminEditingBranchId(null)}
                      onSaveSuccess={() => {
                        handleReportSavedCallback();
                        setAdminEditingBranchId(null);
                      }}
                      isManagerView={true}
                    />
                  </div>
                )}
              </div>
            )}

            {/* 2-B: 서브 개별 사업장(부천, 안산 등) 유저 뷰 */}
            {!session.isManager && (
              <div className="space-y-6">
                
                {/* 만약 제출 완료된 상태라면, 사용자 본인도 미리보기 가능 */}
                {reports[session.id]?.isSubmitted && (
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-emerald-900">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle size={18} className="text-emerald-600 shrink-0" />
                      <div>
                        <p className="font-bold">당월 (6월) 월간 전략회의자료 제출 완료!</p>
                        <p className="text-emerald-700 mt-0.5">정상적으로 기명 날인되어 본사 기획 통합 마스터 시트에 자동 연동 합산 완료되었습니다.</p>
                      </div>
                    </div>
                    <button
                      id="view-my-report-btn"
                      onClick={() => setPreviewingReport(reports[session.id])}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition active:scale-95"
                    >
                      <BookOpen size={12} />
                      제출서류 최종 미리보기
                    </button>
                  </div>
                )}

                {/* 사업장 전용 입력 폼 */}
                <ReportForm 
                  branchId={session.id}
                  branchName={session.name}
                  initialData={reports[session.id]}
                  onBack={() => {
                    const confirmBack = window.confirm("접속을 종료하고 로그인 화면으로 돌아가시겠습니까? 임시저장하지 않은 변경 사항은 소실될 수 있습니다.");
                    if (confirmBack) handleLogout();
                  }}
                  onSaveSuccess={handleReportSavedCallback}
                  isManagerView={false}
                />
              </div>
            )}

          </main>

          {/* 3. 장기적인 팝업 미리보기 - Preview Modal */}
          {previewingReport && (
            <PreviewReport 
              report={previewingReport} 
              onClose={() => setPreviewingReport(null)} 
            />
          )}

        </div>
      )}

    </div>
  );
}

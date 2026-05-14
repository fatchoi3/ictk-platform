// src/config/tourConfig.ts
import type { Step } from 'react-joyride';

export const dashboardTourSteps: Step[] = [
  {
    target: 'body',
    title: '👋 보안 플랫폼에 오신 걸 환영해요!',
    content: '주요 기능들을 간단히 안내해드릴게요. 언제든지 건너뛸 수 있어요.',
    placement: 'center',
  },
  {
    target: '[data-tour="sidebar"]',
    title: '📋 메뉴',
    content: '왼쪽 사이드바에서 각 관리 페이지로 이동할 수 있어요. 역할에 따라 접근 가능한 메뉴가 달라져요.',
    placement: 'right',
  },
  {
    target: '[data-tour="stat-cards"]',
    title: '📊 통계 카드',
    content: '기기 수, 인증 성공/실패, 활성 위협 현황을 한눈에 볼 수 있어요. 30초마다 자동으로 갱신돼요.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="auth-chart"]',
    title: '📈 인증 추이 차트',
    content: '최근 7일간 인증 성공/실패 추이를 확인할 수 있어요.',
    placement: 'top',
  },
  // ↓ 새로 추가
  {
    target: '[data-tour="threat-chart"]',
    title: '🥧 위협 유형 분포',
    content: '무차별 대입, 비정상 접근 등 위협 유형별 분포를 파이차트로 확인할 수 있어요.',
    placement: 'top',
  },
  {
    target: '[data-tour="device-chart"]',
    title: '📊 기기 상태 현황',
    content: '정상/경고/오류/오프라인 기기 현황을 막대차트로 확인할 수 있어요.',
    placement: 'right',
  },
  // ↑ 새로 추가
  {
    target: '[data-tour="realtime-events"]',
    title: '🔴 실시간 보안 이벤트',
    content: '보안 이벤트가 실시간으로 업데이트돼요.',
    placement: 'top',
  },
  {
    target: '[data-tour="theme-toggle"]',
    title: '🎨 테마 설정',
    content: '라이트/다크/시스템 모드를 전환할 수 있어요.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="user-dropdown"]',
    title: '👤 계정 메뉴',
    content: '클릭하면 계정 정보 확인 및 로그아웃을 할 수 있어요.',
    placement: 'bottom',
  },
];

export const devicesTourSteps: Step[] = [
  {
    target: 'body',
    title: '🖥️ 기기 관리',
    content: 'PUF 칩이 탑재된 기기들을 관리하는 페이지예요.',
    placement: 'center',
  },
  {
    target: '[data-tour="device-filter"]',
    title: '🔍 상태 필터',
    content: '정상/경고/오류/오프라인 상태별로 기기를 필터링할 수 있어요.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="device-search"]',
    title: '🔎 검색',
    content: '기기명, PUF ID, IP 주소로 검색하고 타입별로 필터링할 수 있어요.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="device-table"]',
    title: '📋 기기 목록',
    content: '컬럼 헤더를 클릭하면 정렬되고, 행을 클릭하면 상세 정보를 볼 수 있어요.',
    placement: 'top',
  },
];

export const authTourSteps: Step[] = [
  {
    target: 'body',
    title: '🔐 인증 관리',
    content: '사용자별 TOTP 등록 현황을 관리하는 페이지예요.',
    placement: 'center',
  },
  {
    target: '[data-tour="auth-filter"]',
    title: '🏷️ 상태 필터',
    content: '활성/대기중/폐기됨/만료됨 상태별로 필터링할 수 있어요.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="auth-search"]',
    title: '🔎 검색',
    content: '이름, 이메일, 기기명으로 검색할 수 있어요.',
    placement: 'bottom',
  },
  {
    target: '[data-tour="auth-table"]',
    title: '📋 TOTP 목록',
    content: '행을 클릭하면 상세 정보를 보고 TOTP를 폐기하거나 활성화할 수 있어요.',
    placement: 'top',
  },
];

// 경로별 투어 스텝 매핑
export const tourStepsByPath: Record<string, Step[]> = {
  '/dashboard':       dashboardTourSteps,
  '/devices':         devicesTourSteps,
  '/auth-management': authTourSteps,
};

// 경로별 투어 ID 매핑
export const tourIdByPath: Record<string, string> = {
  '/dashboard':       'dashboard',
  '/devices':         'devices',
  '/auth-management': 'auth-management',
};
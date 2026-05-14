// src/config/menuConfig.ts  ← 새 폴더/파일 생성
import type { MenuItem } from '../types/auth';

export const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: '대시보드',
    path: '/dashboard',
    icon: 'LayoutDashboard',
    requiredRole: 'VIEWER',       // 누구나 접근 가능
  },
  {
    id: 'devices',
    label: '기기 관리',
    path: '/devices',
    icon: 'Monitor',
    requiredRole: 'VIEWER',
  },
  {
    id: 'auth',
    label: '인증 관리',
    path: '/auth-management',
    icon: 'KeyRound',
    requiredRole: 'ADMIN',        // 관리자 이상만
  },
  {
    id: 'audit',
    label: '감사 로그',
    path: '/audit',
    icon: 'ClipboardList',
    requiredRole: 'ADMIN',
  },
  {
    id: 'settings',
    label: '설정',
    path: '/settings',
    icon: 'Settings',
    requiredRole: 'SUPER_ADMIN',  // 슈퍼관리자만
  },
];

// 역할 계층 (숫자가 높을수록 권한 높음)
export const roleLevel: Record<string, number> = {
  VIEWER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
};
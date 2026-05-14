export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'VIEWER';
export type AuthStep = 'login' | 'totp-setup' | 'totp-verify';
export type TotpStatus = 'active' | 'pending' | 'revoked' | 'expired';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
}

export interface LoginForm {
    email: string;
    password: string
}

export interface MenuItem {
    id: string;
    label: string;
    path: string;
    icon: string;
    requiredRole: string;
}

export interface TotopSetup {
    secret: string;
    qrCodeUrl: string;
}

export interface TotpRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  status: TotpStatus;
  deviceName: string;       // 등록한 기기 (예: iPhone 15)
  registeredAt: Date;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  failCount: number;        // 인증 실패 횟수
  ipAddress: string;        // 등록 시 IP
}

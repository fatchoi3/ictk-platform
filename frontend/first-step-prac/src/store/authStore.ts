// src/store/authStore.ts 전체 수정
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthStep } from '../types/auth';

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  authStep: AuthStep;           // 현재 인증 단계
  isTotpRegistered: boolean;    // TOTP 등록 여부
  tempUser: User | null;        // TOTP 인증 전 임시 유저
  isLocked: boolean;            // 잠금 상태
  sessionExpiry: number | null; // 세션 만료 시각 (timestamp)

  login: (user: User, token: string) => void;
  logout: () => void;
  setAuthStep: (step: AuthStep) => void;
  setTempUser: (user: User) => void;
  completeTotpSetup: () => void;
  setSessionExpiry: (expiry: number | null) => void;
  lock: () => void;
  unlock: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        authStep: 'login',
        isTotpRegistered: false,
        tempUser: null,
        isLocked : false,
        sessionExpiry: null,

        login: (user, token) =>
            set({
            user,
            accessToken: token,
            isAuthenticated: true,
            authStep: 'login',
            tempUser: null,
            isLocked: false,
            sessionExpiry: null,
            }),

        logout: () =>
            set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            authStep: 'login',
            tempUser: null,
            isLocked: false,
            sessionExpiry: null,
            }),

        setAuthStep: (step) => set({ authStep: step }),

        setTempUser: (user) => set({ tempUser: user }),

        completeTotpSetup: () => set({ isTotpRegistered: true }),

        setSessionExpiry: (expiry) => set({ sessionExpiry: expiry }),

        lock: () => set({ isLocked: true, sessionExpiry: null }),

        unlock: () => set({ isLocked: false }),
    }),
    { name: 'auth-storage' }
  )
);
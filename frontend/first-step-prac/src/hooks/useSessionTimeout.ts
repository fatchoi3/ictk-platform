// src/hooks/useSessionTimeout.ts
import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';

const TIMEOUT_MS = 15 * 60 * 1000;
// 테스트용: const TIMEOUT_MS = 10 * 1000;

export const useSessionTimeout = () => {
  const { isAuthenticated, isLocked } = useAuthStore();

  const lock = useAuthStore(state => state.lock);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lockRef = useRef(lock);
  useEffect(() => {
    lockRef.current = lock;
  }, [lock]);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      lockRef.current();  // ← ref를 통해 호출 (의존성 없음)
    }, TIMEOUT_MS);
  }, []); // ← 빈 배열 — 재생성 안 됨

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || isLocked) {
      clearTimer();
      return;
    }

    const events = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach(e => window.addEventListener(e, resetTimer));
    resetTimer();

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer));
      clearTimer();
    };
  }, [isAuthenticated, isLocked, resetTimer, clearTimer]);
};
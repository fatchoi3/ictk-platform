// src/hooks/useRealtimeEvents.ts
import { useState, useEffect, useRef } from 'react';
import { generateSecurityEvent } from '../api/mockData';
import type { SecurityEvent } from '../types/dashboard';

const MAX_EVENTS = 10; // 최대 10개만 유지

export const useRealtimeEvents = () => {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // 초기 이벤트 3개 생성
    setEvents(Array.from({ length: 3 }, generateSecurityEvent));

    // 3~5초마다 새 이벤트 추가 (랜덤 간격)
    const scheduleNext = () => {
      const delay = Math.random() * 2000 + 3000; // 3~5초
      timerRef.current = setTimeout(() => {
        setEvents(prev => {
          const newEvent = generateSecurityEvent();
          // 최신 이벤트를 앞에 추가, 최대 10개 유지
          return [newEvent, ...prev].slice(0, MAX_EVENTS);
        });
        scheduleNext(); // 다음 이벤트 예약
      }, delay);
    };

    scheduleNext();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return events;
};
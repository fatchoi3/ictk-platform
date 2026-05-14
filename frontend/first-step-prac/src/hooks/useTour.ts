// src/hooks/useTour.ts
import { useEffect } from 'react';
import { useJoyride } from 'react-joyride';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Step } from 'react-joyride';

interface TourStore {
  completedTours: string[];
  markCompleted: (tourId: string) => void;
  resetTour: (tourId: string) => void;
  resetAllTours: () => void;
}

export const useTourStore = create<TourStore>()(
  persist(
    (set) => ({
      completedTours: [],
      markCompleted: (tourId) =>
        set(state => ({
          completedTours: [...new Set([...state.completedTours, tourId])]
        })),
      resetTour: (tourId) =>
        set(state => ({
          completedTours: state.completedTours.filter(id => id !== tourId)
        })),
      resetAllTours: () => set({ completedTours: [] }),
    }),
    { name: 'tour-storage' }
  )
);

export const useTour = (tourId: string, steps: Step[]) => {
  console.log('useTour steps:', steps); // ← 추가해서 확인

  const { markCompleted } = useTourStore();
  
    console.log('useTour steps 2'); // ← 추가해서 확인
  const { controls, Tour, on } = useJoyride({
    steps,
    continuous: true,         
    scrollToFirstStep: true,  

    options: {
      skipBeacon: true,
      showProgress: true,
      buttons: ['back', 'close', 'primary', 'skip'], // ButtonType[]
      primaryColor: '#2563EB',
      overlayColor: 'rgba(0, 0, 0, 0.5)',
      backgroundColor: '#FFFFFF',
      textColor: '#111827',
      zIndex: 1000,
    },

    styles: {
      beacon: { display: 'none' },
      tooltip: {
        borderRadius: '12px',
        padding: '16px',
        fontSize: '14px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
      },
      tooltipTitle: {
        fontSize: '15px',
        fontWeight: '600',
        marginBottom: '6px',
      },
      tooltipContent: {
        padding: '8px 0 4px',
        lineHeight: '1.6',
      },
      tooltipFooter: {
        marginTop: '12px',
      },
      overlay: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
      },
    },

    locale: {
      back: '이전',
      close: '닫기',
      last: '완료',
      next: '다음',
      nextWithProgress: '다음 ({current} / {total})',
      open: '투어 열기',
      skip: '건너뛰기',
    },
  });
console.log('useTour steps 3'); // ← 추가해서 확인
  useEffect(() => {
    const unsubscribe = on('tour:end', () => {
      markCompleted(tourId);
    });
    return unsubscribe;
  }, [on, tourId, markCompleted]);

  return {
    controls,
    Tour,
  };
};
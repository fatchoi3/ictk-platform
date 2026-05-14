// src/types/tour.ts
export interface TourStep {
  target: string;      // CSS 선택자
  title: string;
  content: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  disableBeacon?: boolean;
}
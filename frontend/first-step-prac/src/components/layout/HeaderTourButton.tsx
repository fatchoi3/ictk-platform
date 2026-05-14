// src/components/layout/HeaderTourButton.tsx
import { useLocation } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { useJoyride, type Step } from 'react-joyride';
import { useEffect } from 'react';
import { useTourStore } from '../../hooks/useTour';
import { tourStepsByPath, tourIdByPath } from '../../config/tourConfig';

const HeaderTourButton = () => {
  const { pathname } = useLocation();
  const { completedTours, markCompleted } = useTourStore();

  const steps = tourStepsByPath[pathname] ?? [];
  const tourId = tourIdByPath[pathname] ?? '';

  // 현재 페이지에 투어가 없으면 렌더링 안 함
  if (!steps.length || !tourId) return null;

  const isCompleted = completedTours.includes(tourId);

  return (
    <HeaderTourInner
      steps={steps}
      tourId={tourId}
      isCompleted={isCompleted}
      onComplete={() => markCompleted(tourId)}
    />
  );
};

// useJoyride는 steps가 있어야 하므로 분리
interface InnerProps {
  steps: Step[];
  tourId: string;
  isCompleted: boolean;
  onComplete: () => void;
}

const HeaderTourInner = ({ steps, onComplete }: InnerProps) => {
  const { controls, Tour, on } = useJoyride({
    steps,
    continuous: true,
    scrollToFirstStep: true,
    options: {
      skipBeacon: true,
      showProgress: true,
      buttons: ['back', 'close', 'primary', 'skip'],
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
        color: '#6B7280',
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

  useEffect(() => {
    const unsubscribe = on('tour:end', () => {
      onComplete();
    });
    return unsubscribe;
  }, [on, onComplete]);

  return (
    <>
      {Tour}
        <button
          onClick={() => controls.start()}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl
            text-xs font-medium transition-all duration-200 cursor-pointer
            text-blue-600 hover:bg-blue-100 
            dark:text-blue-400 dark:hover:bg-blue-900/50
            }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          화면 가이드
        </button>
    </>
  );
};

export default HeaderTourButton;
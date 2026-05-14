// src/components/ui/Tooltip.tsx
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

interface TooltipProps {
    children: ReactNode;
    content: ReactNode;
    position?: 'top' | 'bottom' | 'left' | 'right';
    delay?: number;
}

const Tooltip = ({
    children,
    content,
    position = 'bottom',
    delay = 300,
}: TooltipProps) => {
    const [visible, setVisible] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const triggerRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // 위치 계산
    const calcPosition = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const GAP = 8;

        const positions = {
        top:    { top: rect.top - GAP,          left: rect.left + rect.width / 2 },
        bottom: { top: rect.bottom + GAP,        left: rect.left + rect.width / 2 },
        left:   { top: rect.top + rect.height / 2, left: rect.left - GAP },
        right:  { top: rect.top + rect.height / 2, left: rect.right + GAP },
        };

        setCoords(positions[position]);
    };

    const showTooltip = () => {
        calcPosition();
        timerRef.current = setTimeout(() => setVisible(true), delay);
    };

    const hideTooltip = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setVisible(false);
    };

    // 언마운트 시 타이머 정리
    useEffect(() => {
        return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    // transform 방향별 설정
    const transformStyle: Record<string, string> = {
        top:    'translateX(-50%) translateY(-100%)',
        bottom: 'translateX(-50%)',
        left:   'translateX(-100%) translateY(-50%)',
        right:  'translateY(-50%)',
    };

    // 화살표 방향별 스타일
    const arrowStyle: Record<string, string> = {
        top:    'bottom-[-4px] left-1/2 -translate-x-1/2 border-t-gray-800 dark:border-t-gray-700 border-l-transparent border-r-transparent border-b-transparent',
        bottom: 'top-[-4px]  left-1/2 -translate-x-1/2 border-b-gray-800 dark:border-b-gray-700 border-l-transparent border-r-transparent border-t-transparent',
        left:   'right-[-4px] top-1/2 -translate-y-1/2 border-l-gray-800 dark:border-l-gray-700 border-t-transparent border-b-transparent border-r-transparent',
        right:  'left-[-4px]  top-1/2 -translate-y-1/2 border-r-gray-800 dark:border-r-gray-700 border-t-transparent border-b-transparent border-l-transparent',
    };

    return (
        <>
        {/* 트리거 영역 */}
        <div
            ref={triggerRef}
            onMouseEnter={showTooltip}
            onMouseLeave={hideTooltip}
            onFocus={showTooltip}
            onBlur={hideTooltip}
            className="inline-flex"
        >
            {children}
        </div>

        {/* 툴팁 — Portal로 body에 렌더링 (z-index 문제 방지) */}
        {visible && createPortal(
            <div
            className="fixed z-[9999] pointer-events-none"
            style={{
                top: coords.top,
                left: coords.left,
                transform: transformStyle[position],
            }}
            >
            {/* 툴팁 박스 */}
            <div className="relative bg-gray-800 dark:bg-gray-700 text-white
                text-xs rounded-lg px-3 py-2 shadow-lg
                animate-in fade-in zoom-in-95 duration-150
                max-w-[200px] whitespace-normal text-center leading-relaxed"
            >
                {content}
                {/* 화살표 */}
                <div className={`absolute w-0 h-0 border-4 ${arrowStyle[position]}`} />
            </div>
            </div>,
            document.body
        )}
        </>
    );
};

export default Tooltip;
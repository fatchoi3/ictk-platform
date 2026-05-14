// src/components/ui/StatCard.tsx
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  unit?: string;
  trend?: number;       // 양수: 증가, 음수: 감소
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

// 숫자 카운트 애니메이션 훅
const useCountUp = (target: number, duration = 1000) => {
  const [count, setCount] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOut 효과
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return count;
};

const StatCard = ({
  label, value, unit, trend, icon: Icon, iconColor, iconBg
}: StatCardProps) => {
  const count = useCountUp(value);
  const isPositive = trend !== undefined && trend > 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 dark:bg-gray-800  dark:border-gray-700
      hover:shadow-md transition-shadow duration-200"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg}
          flex items-center justify-center flex-shrink-0`}
        >
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium
            ${isPositive ? 'text-green-600' : 'text-red-500'}`}
          >
            {isPositive
              ? <TrendingUp className="w-3.5 h-3.5" />
              : <TrendingDown className="w-3.5 h-3.5" />
            }
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-300">
        {count.toLocaleString()}
        {unit && <span className="text-sm font-normal text-gray-400 dark:text-gray-500 ml-1">{unit}</span>}
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
    </div>
  );
};

export default StatCard;
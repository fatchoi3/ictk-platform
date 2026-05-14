// src/components/ui/SkeletonCard.tsx

const SkeletonCard = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 bg-gray-200 rounded-xl" />
    </div>
    <div className="h-7 bg-gray-200 rounded w-24 mb-2" />
    <div className="h-4 bg-gray-100 rounded w-20" />
  </div>
);

// className prop 타입 추가
interface SkeletonChartProps {
  className?: string;
}

export const SkeletonChart = ({ className = '' }: SkeletonChartProps) => (
  <div className={`bg-white rounded-xl border border-gray-200 p-5 animate-pulse ${className}`}>
    <div className="h-4 bg-gray-200 rounded w-32 mb-4" />
    <div className="h-48 bg-gray-100 rounded" />
  </div>
);

export default SkeletonCard;
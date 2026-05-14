// src/components/ui/ChartCard.tsx
interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  'data-tour'?: string;
}

const ChartCard = ({
  title,
  children,
  className = '',
  'data-tour': dataTour,
}: ChartCardProps) => (
  <div
    data-tour={dataTour}
    className={`bg-white dark:bg-gray-800 rounded-xl
      border border-gray-200 dark:border-gray-700 p-5 ${className}`}
  >
    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
      {title}
    </h3>
    {children}
  </div>
);

export default ChartCard;
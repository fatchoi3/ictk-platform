// src/components/ui/TourButton.tsx
import { HelpCircle } from 'lucide-react';

interface TourButtonProps {
  onStart: () => void;
}

const TourButton = ({ onStart}: TourButtonProps) => (
    <button
      onClick={onStart}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-medium transition-all duration-200 cursor-pointer
        bg-blue-50  text-blue-400 hover:bg-blue-100
        dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/50"
    >
        <HelpCircle className="w-3.5 h-3.5" />
        화면 가이드
    </button>
);

export default TourButton;
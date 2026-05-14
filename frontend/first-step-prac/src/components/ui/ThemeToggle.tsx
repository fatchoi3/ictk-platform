// src/components/ui/ThemeToggle.tsx
import { Sun, Moon, Monitor } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { motion } from 'framer-motion';
import Tooltip from './Tooltip';

type Theme = 'light' | 'dark' | 'system';

// OS 다크모드 여부 감지
const isOsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

const themes: {
  value: Theme;
  icon: typeof Sun;
  label: string;
  tooltip: React.ReactNode;
}[] = [
  {
    value: 'light',
    icon: Sun,
    label: '라이트',
    tooltip: '항상 밝은 화면으로 고정',
  },
  {
    value: 'system',
    icon: Monitor,
    label: '시스템',
    tooltip: (
      <span>
        OS 설정을 따라가요.<br />
        현재 OS:{' '}
        <span className={`font-medium ${isOsDark ? 'text-blue-300' : 'text-yellow-300'}`}>
          {isOsDark ? '다크모드' : '라이트모드'}
        </span>
        {'\n'}OS 설정이 바뀌면 자동으로 같이 바뀌어요.
      </span>
    ),
  },
  {
    value: 'dark',
    icon: Moon,
    label: '다크',
    tooltip: '항상 어두운 화면으로 고정',
  },
];

const ThemeToggle = () => {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800
      rounded-xl p-1 shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      {themes.map(({ value, icon: Icon, label, tooltip }) => (
        <Tooltip
          key={value}
          content={tooltip}
          position="bottom"
          delay={400}
        >
          <button
            onClick={() => setTheme(value)}
            aria-label={label}
            className="relative px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer "
          >
            {/* 활성화 배경 */}
            {theme === value && (
              <motion.div
                layoutId="theme-indicator"
                className="absolute inset-0 bg-white dark:bg-gray-700
                  rounded-lg shadow-sm"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              />
            )}
            <Icon className={`relative w-3.5 h-3.5 transition-colors
              ${theme === value
                ? 'text-gray-900 dark:text-gray-100'
                : 'text-gray-400 dark:text-gray-500'
              }`}
            />
          </button>
        </Tooltip>
      ))}
    </div>
  );
};

export default ThemeToggle;
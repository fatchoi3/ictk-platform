// src/components/layout/CommonLayout.tsx
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import UserDropdown from './UserDropdown';
import LockScreen from './LockScreen';
import PageTransition from './PageTransition';
import HeaderTourButton from './HeaderTourButton';
import ThemeToggle from '../ui/ThemeToggle';
import { menuItems } from '../../config/menuConfig';
import { useAuthStore } from '../../store/authStore';
import { useSessionTimeout } from '../../hooks/useSessionTimeout';

const CommonLayout = () => {
  const { pathname } = useLocation();
  const { isLocked } = useAuthStore();
  const currentMenu = menuItems.find(item => item.path === pathname);

  useSessionTimeout();

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900
      overflow-hidden p-4 gap-4 transition-colors duration-300"
    >
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden
        bg-white dark:bg-gray-800 rounded-2xl
        border border-gray-200 dark:border-gray-700 shadow-sm"
      >
        {/* 헤더 */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700
          flex items-center justify-between flex-shrink-0"
        >
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            {currentMenu?.label ?? ''}
          </h1>
          <div className="flex items-center gap-3">
            <HeaderTourButton />
            <div data-tour="theme-toggle">    {/* ← 투어 타겟 */}
              <ThemeToggle />
            </div>
            <div data-tour="user-dropdown">   {/* ← 투어 타겟 */}
              <UserDropdown />
            </div>
          </div>
        </div>

        {/* 페이지 전환 애니메이션 */}
        <main className="flex-1 overflow-y-auto px-6 py-6">
          <AnimatePresence mode="wait">
            <PageTransition key={pathname}>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>

      {/* 잠금 화면 */}
      <AnimatePresence>
        {isLocked && <LockScreen />}
      </AnimatePresence>
    </div>
  );
};

export default CommonLayout;
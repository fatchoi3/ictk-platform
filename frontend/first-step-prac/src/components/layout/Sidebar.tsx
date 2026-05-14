// src/components/layout/Sidebar.tsx
import { NavLink } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  Monitor,
  KeyRound,
  ClipboardList,
  Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { menuItems, roleLevel } from '../../config/menuConfig';
import type { MenuItem } from '../../types/auth';

// 아이콘 이름 → 컴포넌트 매핑
const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Monitor,
  KeyRound,
  ClipboardList,
  Settings,
};

interface SidebarMenuItemProps {
  item: MenuItem;
}

// 개별 메뉴 아이템
const SidebarMenuItem = ({ item }: SidebarMenuItemProps) => {
  const Icon = iconMap[item.icon];

  return (
    <NavLink // isActive는 
      to={item.path}
      className={({ isActive }) => `
        flex items-center gap-3 px-3 py-2.5 rounded-lg
        text-sm transition-all duration-150 group
        ${isActive
          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
        }
      `}
    >
      {({ isActive }) => (
        <>
          {Icon && (
            <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
          )}
          <span className="flex-1">{item.label}</span>
          {/* {isActive && (
            <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
          )} */}
        </>
      )}
    </NavLink>
  );
};

const Sidebar = () => {
  const { user } = useAuthStore();
  
  // 현재 유저 역할에 맞는 메뉴만 필터링
  const visibleMenus = menuItems.filter(item =>
    user ? roleLevel[user.role] >= roleLevel[item.requiredRole] : false
  );

  return (
    <aside
      data-tour="sidebar" 
      className="w-60 flex-shrink-0 h-screen bg-transparent flex flex-col"
    >

      {/* 로고 */}
      <div className="px-5 py-5 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight">
              보안 플랫폼
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 leading-tight">
              Security Dashboard
            </p>
          </div>
        </div>
      </div>

      {/* 메뉴 */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        <p className="text-xs font-medium text-gray-400 dark:text-gray-600
          px-3 mb-1 uppercase tracking-wider"
        >
          메뉴
        </p>
        {visibleMenus.map(item => (
          <SidebarMenuItem key={item.id} item={item} />
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
// src/components/layout/UserDropdown.tsx
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, ChevronDown } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const roleBadgeStyle: Record<string, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-blue-100 text-blue-700',
  VIEWER: 'bg-gray-100 text-gray-600',
};

const roleLabelMap: Record<string, string> = {
  SUPER_ADMIN: '슈퍼관리자',
  ADMIN: '관리자',
  VIEWER: '뷰어',
};

const UserDropdown = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="relative flex items-center gap-4 px-3.5 transition-all duration-150" ref={dropdownRef}>
        <div onClick={() => setIsOpen(prev => !prev)} className="flex items-center gap-2 bg-slate-50 px-2 py-2 rounded-sm cursor-pointer shadow-sm hover:shadow-md dark:bg-gray-800
        ">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-sm font-medium text-blue-600">
              {user?.name?.[0] ?? 'U'}
            </span>
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-[90px]">
            {user?.name}
          </span>
          <ChevronDown
          className={`w-4 h-4 text-gray-400 dark:text-gray-500 transition-transform duration-200
            ${isOpen ? 'rotate-180' : ''}`}
        />
        </div>

        
      

      {/* 드롭다운 패널 */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56
          bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg
          overflow-hidden z-50"
        >
          {/* 계정 정보 */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <span className="text-base font-medium text-blue-600">
                  {user?.name?.[0] ?? 'U'}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-300 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-300 truncate">
                  {user?.email}
                </p>
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium mt-0.5 inline-block
                  ${roleBadgeStyle[user?.role ?? 'VIEWER']}`}
                >
                  {roleLabelMap[user?.role ?? 'VIEWER']}
                </span>
              </div>
            </div>
          </div>

          {/* 드롭다운 메뉴 */}
          <div className="py-1">
            <button
              onClick={() => {
                setIsOpen(false);
                // 나중에 프로필 페이지로 이동
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5
                text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <User className="w-4 h-4 text-gray-400 dark:text-gray-500" />
              내 계정
            </button>
          </div>

          {/* 로그아웃 */}
          <div className="py-1 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5
                text-sm text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              로그아웃
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default UserDropdown;
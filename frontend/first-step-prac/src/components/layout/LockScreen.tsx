// src/components/layout/LockScreen.tsx
import { useState } from 'react';
import { Lock, LogOut, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { motion } from 'framer-motion';


const LockScreen = () => {
  const { user, unlock, logout } = useAuthStore();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleUnlock = async () => {
    if (!password) return;
    setLoading(true);
    setError('');

    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      // Mock 검증 (실제로는 서버 검증)
      if (password === 'password123') {
        unlock();
      } else {
        setError('비밀번호가 올바르지 않습니다.');
        setPassword('');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Enter 키 입력 시 잠금 해제
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleUnlock();
  };

  return (
    <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm
      flex items-center justify-center z-50"
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="w-full max-w-sm mx-4"
    >

        {/* 잠금 카드 */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* 상단 — 잠금 아이콘 + 안내 */}
          <div className="bg-gray-50 px-6 py-8 text-center border-b border-gray-100">
            <div className="inline-flex items-center justify-center
              w-16 h-16 bg-gray-200 rounded-full mb-4"
            >
              <Lock className="w-7 h-7 text-gray-500" />
            </div>
            <p className="text-sm text-gray-500">화면이 잠겼습니다</p>
            <p className="text-base font-medium text-gray-900 mt-1">
              계속하려면 비밀번호를 입력하세요
            </p>
          </div>

          {/* 유저 정보 */}
          <div className="px-6 py-4 flex items-center gap-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-full bg-blue-100
              flex items-center justify-center flex-shrink-0"
            >
              <span className="text-base font-medium text-blue-600">
                {user?.name?.[0]}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-400">{user?.email}</p>
            </div>
          </div>

          {/* 비밀번호 입력 */}
          <div className="px-6 py-6">
            <div className="relative mb-4">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="비밀번호 입력"
                autoFocus
                className={`
                  w-full px-4 py-3 pr-11 rounded-xl border text-sm
                  outline-none transition-all
                  ${error
                    ? 'border-red-400 focus:ring-2 focus:ring-red-100 bg-red-50'
                    : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }
                `}
              />
              {/* 비밀번호 표시/숨김 */}
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2
                  text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword
                  ? <EyeOff className="w-4 h-4" />
                  : <Eye className="w-4 h-4" />
                }
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-500 mb-4 text-center">{error}</p>
            )}

            {/* 테스트 안내 */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg
              px-3 py-2 mb-4"
            >
              <p className="text-xs text-amber-700 text-center">
                테스트 비밀번호:
                <span className="font-mono font-medium"> password123</span>
              </p>
            </div>

            <Button
              onClick={handleUnlock}
              loading={loading}
              disabled={!password}
            >
              잠금 해제
            </Button>

            {/* 로그아웃 */}
            <button
              onClick={handleLogout}
              className="w-full mt-3 flex items-center justify-center gap-2
                text-sm text-gray-400 hover:text-red-500 transition-colors py-2"
            >
              <LogOut className="w-4 h-4" />
              다른 계정으로 로그인
            </button>
          </div>
        </div>
      </motion.div>
  </motion.div>
  );
};

export default LockScreen;
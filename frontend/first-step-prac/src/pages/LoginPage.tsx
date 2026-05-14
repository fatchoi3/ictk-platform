// src/pages/LoginPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Shield } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import type { LoginForm, User } from '../types/auth';
import { motion } from 'framer-motion';

// 유효성 검사 스키마
const loginSchema = z.object({
  email: z.string().email('올바른 이메일 형식이 아닙니다'),
  password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다'),
});

const LoginPage = () => {
  const navigate = useNavigate();
  const { setTempUser, isTotpRegistered} = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });
  
  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setServerError('');

    try {
      // 실제 API 연동 전 임시 Mock 로그인
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (data.email === 'admin@jong.com' && data.password === 'password123') {
        const tempUser:User = {
            id: '1',
            email: data.email,
            name: '관리자',
            role: 'ADMIN',
        };

        // 임시 유저 저장 (TOTP 인증전)
        setTempUser(tempUser);

        // TOTP 등록 여부에 따라 분기
        if (isTotpRegistered) {
            navigate('/totp-verify'); // 등록된 경우 -> 인증 화면으로
        } else {
            navigate('/totp-setup'); // 미등록인 경우 -> 등록 화면으로
        }
        
      } else {
        setServerError('이메일 또는 비밀번호가 올바르지 않습니다');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTestTextClick = (field: 'email' | 'password', value: string) => {
    setValue(field, value);
  };

  return (
    <div className="min-h-screen flex items-center justify-center
      bg-gray-50 dark:bg-gray-900"
    >
      <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="w-full max-w-sm"
    >
      {/* 로고 영역 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.3 }}
        className="text-center mb-8"
      >
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">보안 플랫폼</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">계정에 로그인하세요</p>
         </motion.div>

        {/* 로그인 카드 */}
        <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
        className="bg-white dark:bg-gray-800 rounded-2xl
          shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">

            <Input
              id="email"
              label="이메일"
              type="email"
              placeholder="admin@jong.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              id="password"
              label="비밀번호"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            {/* 서버 에러 메시지 */}
            {serverError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
                <p className="text-sm text-red-600">{serverError}</p>
              </div>
            )}

            <Button type="submit" loading={loading} className="mt-2">
              {loading ? '로그인 중...' : '로그인'}
            </Button>

          </form>

          {/* 테스트 계정 안내 */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
            <p className="text-xs text-gray-400 text-center">
              테스트 계정 : 
            </p>
            <p className="text-xs text-gray-400 text-center cursor-pointer" onClick={() => handleTestTextClick('email', 'admin@jong.com')}>
              admin@jong.com
            </p>
            <p className="text-xs text-gray-400 text-center cursor-pointer" onClick={() => handleTestTextClick('password', 'password123')}>
              password123
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
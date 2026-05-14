// src/pages/TotpVerifyPage.tsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import Button from '../components/ui/Button';

const TotpVerifyPage = () => {
    const navigate = useNavigate();
    const { tempUser, login, isAuthenticated  } = useAuthStore();
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // 30초 타이머
    const [timeLeft, setTimeLeft] = useState(30 - (Math.floor(Date.now() / 1000) % 30));
    // navigate 또는 인증 완료 시 interval 즉시 정리
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // 타이머 시작
    const startTimer = () => {
    // 기존 타이머 먼저 정리
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
        const remaining = 30 - (Math.floor(Date.now() / 1000) % 30);
        setTimeLeft(remaining);
    }, 1000);
    };

    // 타이머 정리
    const stopTimer = () => {
    if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
    }
    };

    // 컴포넌트 마운트 시 시작, 언마운트 시 정리
    useEffect(() => {
        startTimer();
        return () => stopTimer();  // 페이지 이동 시 자동 정리
    }, []);

    useEffect(() => {
        if (!tempUser && !isAuthenticated ) {
            navigate('/login');
        }
    }, [tempUser, isAuthenticated, navigate ]);

    // 타이머 카운트다운
    useEffect(() => {
        const timer = setInterval(() => {
        const remaining = 30 - (Math.floor(Date.now() / 1000) % 30);
        setTimeLeft(remaining);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleVerify = async () => {
        if (code.length !== 6) return;
        setLoading(true);
        setError('');

        try {
            await new Promise(resolve => setTimeout(resolve, 800));
                
            if (code === '123456') {
                stopTimer();   // ← 인증 완료 시 타이머 즉시 정지
                login(tempUser!, 'mock-jwt-token');
                navigate('/dashboard');
            } else {
                setError('코드가 올바르지 않거나 만료되었습니다.');
                setCode('');
            }
        } finally {
            setLoading(false);
        }
    };

    // 6자리 입력 완료 시 자동 검증
    useEffect(() => {
        if (code.length === 6) handleVerify();
    }, [code]);

    const timerColor =
        timeLeft <= 5 ? 'text-red-500' :
        timeLeft <= 10 ? 'text-amber-500' :
        'text-green-500';

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-sm">

            <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
                <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">2단계 인증</h1>
            <p className="text-sm text-gray-500 mt-1">
                인증 앱의 6자리 코드를 입력하세요
            </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">

            {/* 유저 정보 */}
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                    {tempUser?.name?.[0]}
                </span>
                </div>
                <div>
                <p className="text-sm font-medium text-gray-900">{tempUser?.name}</p>
                <p className="text-xs text-gray-400">{tempUser?.email}</p>
                </div>
            </div>

            {/* 타이머 */}
            <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-500">인증 코드</p>
                <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${timerColor.replace('text', 'bg')} animate-pulse`} />
                <span className={`text-sm font-mono font-medium ${timerColor}`}>
                    {timeLeft}초
                </span>
                </div>
            </div>

            {/* 코드 입력 */}
            <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoFocus
                className={`
                w-full text-center text-3xl font-mono tracking-[0.5em]
                px-4 py-4 rounded-xl border outline-none transition-all mb-2
                ${error
                    ? 'border-red-400 focus:ring-2 focus:ring-red-100 bg-red-50'
                    : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                }
                `}
            />

            {error && (
                <p className="text-xs text-red-500 text-center mb-3">{error}</p>
            )}

            {/* 타이머 바 */}
            <div className="h-1 bg-gray-100 rounded-full mb-4 overflow-hidden">
                <div
                className={`h-full rounded-full transition-all duration-1000 ${
                    timeLeft <= 5 ? 'bg-red-400' :
                    timeLeft <= 10 ? 'bg-amber-400' :
                    'bg-green-400'
                }`}
                style={{ width: `${(timeLeft / 30) * 100}%` }}
                />
            </div>

            {/* 테스트 안내 */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
                <p className="text-xs text-amber-700 text-center">
                테스트용 코드: <span className="font-mono font-medium">123456</span>
                </p>
            </div>

            <Button
                onClick={handleVerify}
                loading={loading}
                disabled={code.length !== 6}
            >
                인증
            </Button>

            <button
                onClick={() => navigate('/login')}
                className="w-full mt-3 text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
                ← 다른 계정으로 로그인
            </button>
            </div>
        </div>
        </div>
    );
};

export default TotpVerifyPage;
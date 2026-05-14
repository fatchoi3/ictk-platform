// src/pages/TotpSetupPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import Button from '../components/ui/Button';

// Mock QR 코드 생성 (실제로는 서버에서 받아옴)
const MOCK_SECRET = 'JBSWY3DPEHPK3PXP';
const MOCK_QR_URL = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/보안플랫폼:admin@ictk.com?secret=${MOCK_SECRET}&issuer=보안플랫폼`;

const TotpSetupPage = () => {
  const navigate = useNavigate();
  const { tempUser, login, isAuthenticated, completeTotpSetup } = useAuthStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'qr' | 'verify'>('qr');

  // tempUser 없으면 로그인으로
    useEffect(() => {
    if (!tempUser && !isAuthenticated) {
        navigate('/login');
    }
    }, [tempUser, isAuthenticated, navigate]);

  const handleVerify = async () => {
    if (code.length !== 6) return;
    setLoading(true);
    setError('');

    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      // Mock 검증 (실제로는 서버 검증)
      if (code === '123456') {
        completeTotpSetup();
        login(tempUser!, 'mock-jwt-token');
        navigate('/dashboard');
      } else {
        setError('코드가 올바르지 않습니다. 다시 확인해 주세요.');
        setCode('');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm">

        {/* 로고 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">2단계 인증 설정</h1>
          <p className="text-sm text-gray-500 mt-1">
            Google Authenticator로 QR코드를 스캔하세요
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">

          {step === 'qr' ? (
            <>
              {/* 단계 표시 */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-xs text-white font-medium">1</span>
                  </div>
                  <span className="text-sm font-medium text-blue-600">QR 스캔</span>
                </div>
                <div className="flex-1 h-px bg-gray-200" />
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-xs text-gray-500 font-medium">2</span>
                  </div>
                  <span className="text-sm text-gray-400">코드 확인</span>
                </div>
              </div>

              {/* QR 코드 */}
              <div className="flex justify-center mb-6">
                <div className="p-3 border-2 border-gray-200 rounded-xl">
                  <img
                    src={MOCK_QR_URL}
                    alt="TOTP QR Code"
                    className="w-44 h-44"
                  />
                </div>
              </div>

              {/* 수동 입력용 시크릿 */}
              <div className="bg-gray-50 rounded-lg px-4 py-3 mb-6">
                <p className="text-xs text-gray-500 mb-1">QR코드를 스캔할 수 없다면 아래 코드를 직접 입력하세요</p>
                <p className="font-mono text-sm text-gray-900 tracking-widest text-center">
                  {MOCK_SECRET}
                </p>
              </div>

              <Button onClick={() => setStep('verify')}>
                다음 — 코드 확인
              </Button>
            </>
          ) : (
            <>
              {/* 단계 표시 */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                  <span className="text-sm text-gray-400">QR 스캔</span>
                </div>
                <div className="flex-1 h-px bg-blue-200" />
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-xs text-white font-medium">2</span>
                  </div>
                  <span className="text-sm font-medium text-blue-600">코드 확인</span>
                </div>
              </div>

              <p className="text-sm text-gray-600 text-center mb-6">
                앱에 표시된 6자리 코드를 입력하세요
              </p>

              {/* 6자리 코드 입력 */}
              <div className="mb-4">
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
                    px-4 py-4 rounded-xl border outline-none transition-all
                    ${error
                      ? 'border-red-400 focus:ring-2 focus:ring-red-100'
                      : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                    }
                  `}
                />
                {error && (
                  <p className="text-xs text-red-500 mt-2 text-center">{error}</p>
                )}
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
                인증 완료
              </Button>

              <button
                onClick={() => { setStep('qr'); setCode(''); setError(''); }}
                className="w-full mt-3 text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                ← QR코드 다시 보기
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TotpSetupPage;
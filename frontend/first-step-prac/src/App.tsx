// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import TotpSetupPage from './pages/TotpSetupPage';
import TotpVerifyPage from './pages/TotpVerifyPage';
import DashboardPage from './pages/DashboardPage';
import DevicesPage from './pages/DevicesPage';
import AuthManagementPage from './pages/AuthManagementPage';
import ProtectedRoute from './components/layout/ProtectedRoute';
import CommonLayout from './components/layout/CommonLayout';
import { useThemeInit } from './hooks/useThemeInit';


const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="flex items-center justify-center h-64">
    <p className="text-gray-400 text-sm">{title} — 준비 중</p>
  </div>
);

const ProtectedLayout = () => (
  <ProtectedRoute>
    <CommonLayout />  {/* Outlet이 내부에 있어서 자식 자동 렌더링 */}
  </ProtectedRoute>
);

function App() {
  useThemeInit();  // ← 앱 시작 시 테마 초기화
  return (
    <BrowserRouter>
      <Routes>
        {/* 공개 라우트 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/totp-setup"   element={<TotpSetupPage />} />
        <Route path="/totp-verify"  element={<TotpVerifyPage />} />

        {/* 보호된 라우트 */}
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard"       element={<DashboardPage />} />
          <Route path="/devices"         element={<DevicesPage />} />
          <Route path="/auth-management" element={<AuthManagementPage />} />
          <Route path="/audit"           element={<PlaceholderPage title="감사 로그" />} />
          <Route path="/settings"        element={<PlaceholderPage title="설정" />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
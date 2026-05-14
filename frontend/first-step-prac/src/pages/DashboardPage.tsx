// src/pages/DashboardPage.tsx
import { useQuery } from '@tanstack/react-query';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  Monitor, ShieldCheck, ShieldX, AlertTriangle,
  CheckCircle2, XCircle, AlertCircle, Info,
} from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';
import { useRealtimeEvents } from '../hooks/useRealtimeEvents';
import StatCard from '../components/ui/StatCard';
import ChartCard from '../components/ui/ChartCard';
import SkeletonCard, { SkeletonChart } from '../components/ui/SkeletonCard';
import type { SecurityEvent, ThreatType, DeviceStatus } from '../types/dashboard';

const eventStyle: Record<SecurityEvent['type'], {
  icon: typeof CheckCircle2;
  color: string;
  bg: string;
}> = {
  success: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
  fail:    { icon: XCircle,      color: 'text-red-500',   bg: 'bg-red-50   dark:bg-red-900/20' },
  warning: { icon: AlertCircle,  color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  info:    { icon: Info,         color: 'text-blue-500',  bg: 'bg-blue-50  dark:bg-blue-900/20' },
};

const DashboardPage = () => {
  const events = useRealtimeEvents();

  const { data: summary,      isLoading: summaryLoading } =
    useQuery({ queryKey: ['summary'],      queryFn: dashboardApi.getSummary });

  const { data: authTrends,   isLoading: trendsLoading } =
    useQuery({ queryKey: ['authTrends'],   queryFn: dashboardApi.getAuthTrends });

  const { data: deviceStatus, isLoading: deviceLoading } =
    useQuery({ queryKey: ['deviceStatus'], queryFn: dashboardApi.getDeviceStatus });

  const { data: threatTypes,  isLoading: threatLoading } =
    useQuery({ queryKey: ['threatTypes'],  queryFn: dashboardApi.getThreatTypes });

  return (
    <>
      {/* 페이지 헤더 + 투어 버튼 */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          보안 현황을 한눈에 확인하세요
        </p>
      </div>

      {/* 통계 카드 */}
      <div data-tour="stat-cards" className="grid grid-cols-4 gap-4 mb-6">
        {summaryLoading ? (
          Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              label="총 기기 수"
              value={summary!.totalDevices}
              trend={5}
              icon={Monitor}
              iconColor="text-blue-600"
              iconBg="bg-blue-50 dark:bg-blue-900/30"
            />
            <StatCard
              label="인증 성공"
              value={summary!.authSuccess}
              unit="건"
              trend={12}
              icon={ShieldCheck}
              iconColor="text-green-600"
              iconBg="bg-green-50 dark:bg-green-900/30"
            />
            <StatCard
              label="인증 실패"
              value={summary!.authFail}
              unit="건"
              trend={-8}
              icon={ShieldX}
              iconColor="text-red-500"
              iconBg="bg-red-50 dark:bg-red-900/30"
            />
            <StatCard
              label="활성 위협"
              value={summary!.activeThreats}
              unit="건"
              trend={-3}
              icon={AlertTriangle}
              iconColor="text-amber-500"
              iconBg="bg-amber-50 dark:bg-amber-900/30"
            />
          </>
        )}
      </div>

      {/* 차트 영역 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {trendsLoading ? (
          <SkeletonChart className="col-span-2" />
        ) : (
          <ChartCard
            data-tour="auth-chart"
            title="인증 성공/실패 추이 (최근 7일)"
            className="col-span-2"
          >
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={authTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E5E7EB',
                    fontSize: '13px',
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="success"
                  name="인증 성공"
                  stroke="#22C55E"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#22C55E' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="fail"
                  name="인증 실패"
                  stroke="#EF4444"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#EF4444' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {threatLoading ? (
          <SkeletonChart />
        ) : (
          <ChartCard 
            title="위협 유형 분포"
            data-tour="threat-chart"
          >
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={threatTypes}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {threatTypes!.map((entry: ThreatType, i: number) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E5E7EB',
                    fontSize: '13px',
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      {/* 기기 상태 + 실시간 이벤트 */}
      <div className="grid grid-cols-3 gap-4">
        {deviceLoading ? (
          <SkeletonChart />
        ) : (
          <ChartCard 
          title="기기 상태 현황"
          data-tour="device-chart"
          >
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deviceStatus} layout="vertical">
                <XAxis
                  type="number"
                  tick={{ fontSize: 12, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="status"
                  tick={{ fontSize: 12, fill: '#6B7280' }}
                  axisLine={false}
                  tickLine={false}
                  width={55}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E5E7EB',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="count" name="기기 수" radius={[0, 6, 6, 0]}>
                  {deviceStatus!.map((entry: DeviceStatus, i: number) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        <div
          data-tour="realtime-events"
          className="col-span-2 bg-white dark:bg-gray-800 rounded-xl
            border border-gray-200 dark:border-gray-700 p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              실시간 보안 이벤트
            </h3>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400">실시간</span>
            </div>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {events.map(event => {
              const style = eventStyle[event.type];
              const Icon = style.icon;
              return (
                <div
                  key={event.id}
                  className={`flex items-center gap-3 px-3 py-2.5
                    rounded-lg ${style.bg} transition-all duration-300`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${style.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium ${style.color}`}>
                      {event.message}
                    </p>
                    <p className="text-xs text-gray-400">{event.device}</p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {event.timestamp.toLocaleTimeString('ko-KR', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
// src/api/mockData.ts
import type { AuthTrend, DeviceStatus, ThreatType, SecurityEvent } from '../types/dashboard';
import type { Device } from '../types/device';
import type { TotpRecord } from '../types/auth';

const deviceNames = [
  '공장 게이트웨이', '창고 센서', '사무실 IoT', '서버룸 모니터',
  '출입 단말기', '환경 센서', '네트워크 허브', '보안 카메라',
];

const locations = ['서울 본사', '부산 지사', '인천 공장', '대전 R&D'];
const types = ['IoT', 'Gateway', 'Server', 'Mobile'] as const;

export const generateDevices = (count = 50): Device[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `device-${i + 1}`,
    chipId: `ICTK-PUF-${String(i + 1).padStart(4, '0')}`,
    name: `${deviceNames[i % deviceNames.length]} ${i + 1}`,
    type: types[i % types.length],
    status: i % 10 === 0 ? 'error'
          : i % 7 === 0 ? 'offline'
          : i % 5 === 0 ? 'warning'
          : 'active',
    ipAddress: `192.168.${Math.floor(i / 255)}.${(i % 255) + 1}`,
    location: locations[i % locations.length],
    registeredAt: new Date(Date.now() - i * 86400000 * 3),
    lastSeenAt: new Date(Date.now() - i * 3600000),
    firmwareVersion: `v${1 + Math.floor(i / 10)}.${i % 10}.0`,
    authCount: Math.floor(Math.random() * 1000) + 100,
    authFailCount: Math.floor(Math.random() * 10),
  }));

// 최근 7일 인증 데이터 생성
export const generateAuthTrends = (): AuthTrend[] => {
  const days = ['월', '화', '수', '목', '금', '토', '일'];
  return days.map(day => ({
    day,
    success: Math.floor(Math.random() * 300) + 100,
    fail: Math.floor(Math.random() * 20) + 1,
  }));
};

// 기기 상태 데이터
export const generateDeviceStatus = (): DeviceStatus[] => [
  { status: '정상', count: 98,  color: '#22C55E' },
  { status: '경고', count: 15,  color: '#F59E0B' },
  { status: '오류', count: 7,   color: '#EF4444' },
  { status: '오프라인', count: 8, color: '#9CA3AF' },
];

// 위협 유형 데이터
export const generateThreatTypes = (): ThreatType[] => [
  { type: '무차별 대입', count: 42, color: '#EF4444' },
  { type: '비정상 접근', count: 28, color: '#F59E0B' },
  { type: '인증 실패',   count: 19, color: '#3B82F6' },
  { type: '기타',        count: 11, color: '#9CA3AF' },
];

// 실시간 보안 이벤트 생성
export const generateSecurityEvent = (): SecurityEvent => {
  const events = [
    { type: 'success', message: 'PUF 칩 인증 성공', device: `CHIP-${Math.floor(Math.random() * 999)}` },
    { type: 'fail',    message: '인증 실패 감지',    device: `CHIP-${Math.floor(Math.random() * 999)}` },
    { type: 'warning', message: '비정상 접근 시도',  device: `CHIP-${Math.floor(Math.random() * 999)}` },
    { type: 'info',    message: '새 기기 등록',      device: `CHIP-${Math.floor(Math.random() * 999)}` },
  ] as const;
  const event = events[Math.floor(Math.random() * events.length)];

  return {
    id: crypto.randomUUID(),
    ...event,
    timestamp: new Date(),
  };
};

const userNames = ['김보안', '이인증', '박관리', '최개발', '정운영', '한시스템'];
const totpDeviceNames = ['iPhone 15', 'Galaxy S24', 'Google Pixel', 'MacBook Pro', 'Windows PC'];
const totpStatuses = ['active', 'active', 'active', 'pending', 'revoked', 'expired'] as const;

export const generateTotpRecords = (count = 30): TotpRecord[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `totp-${i + 1}`,
    userId: `user-${i + 1}`,
    userName: `${userNames[i % userNames.length]} ${i + 1}`,
    userEmail: `user${i + 1}@ictk.com`,
    userRole: (i % 5 === 0 ? 'SUPER_ADMIN' : i % 3 === 0 ? 'ADMIN' : 'VIEWER') as TotpRecord['userRole'],
    status: totpStatuses[i % totpStatuses.length],
    deviceName: totpDeviceNames[i % totpDeviceNames.length],  // ← 기기용 말고 TOTP용으로
    registeredAt: new Date(Date.now() - i * 86400000 * 2),
    lastUsedAt: i % 4 === 0 ? null : new Date(Date.now() - i * 3600000),
    expiresAt: i % 3 === 0 ? new Date(Date.now() + 86400000 * 30) : null,
    failCount: Math.floor(Math.random() * 5),
    ipAddress: `192.168.1.${(i % 254) + 1}`,
  }));
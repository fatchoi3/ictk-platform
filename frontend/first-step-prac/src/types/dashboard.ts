export interface AuthTrend {
    day: string;
    success: number;
    fail: number;
}

export interface DeviceStatus {
    status: string;
    count: number;
    color: string;
}

export interface ThreatType {
    type: string;
    count: number;
    color: string;
}

export interface SecurityEvent {
    id: string;
    type: 'success' | 'fail' | 'warning' | 'info';
    message: string;
    device: string;
    timestamp: Date;
}

export interface DashboardSummary {
  totalDevices: number;
  authSuccess: number;
  authFail: number;
  activeThreats: number;
}
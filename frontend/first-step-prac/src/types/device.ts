export type DeviceStatus = 'active' | 'warning' | 'error' | 'offline';
export type DeviceType = 'IoT' | 'Gateway' | 'Server' | 'Mobile';

export interface Device {
  id: string;
  chipId: string;
  name: string;
  type: DeviceType;
  status: DeviceStatus;
  ipAddress: string;
  location: string;
  registeredAt: Date;
  lastSeenAt: Date;
  firmwareVersion: string;
  authCount: number;
  authFailCount: number;
}

export interface DeviceFilter {
    search: string;
    status: DeviceStatus | 'all';
    type: DeviceType | 'all';
}
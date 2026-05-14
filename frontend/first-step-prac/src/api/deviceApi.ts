// src/api/deviceApi.ts
import { generateDevices } from './mockData';
import type { Device } from '../types/device';

// 한 번만 생성해서 재사용 (새로고침마다 바뀌지 않도록)
const MOCK_DEVICES = generateDevices(50);

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const deviceApi = {
  getDevices: async (): Promise<Device[]> => {
    await delay(500);
    return MOCK_DEVICES;
  },

  getDevice: async (id: string): Promise<Device> => {
    await delay(300);
    const device = MOCK_DEVICES.find(d => d.id === id);
    if (!device) throw new Error('기기를 찾을 수 없습니다');
    return device;
  },

  updateDevice: async (id: string, updates: Partial<Device>): Promise<Device> => {
    await delay(600);
    const index = MOCK_DEVICES.findIndex(d => d.id === id);
    if (index === -1) throw new Error('기기를 찾을 수 없습니다');
    MOCK_DEVICES[index] = { ...MOCK_DEVICES[index], ...updates };
    return MOCK_DEVICES[index];
  },
};
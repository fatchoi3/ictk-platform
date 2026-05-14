// src/api/dashboardApi.ts
import {
  generateAuthTrends,
  generateDeviceStatus,
  generateThreatTypes,
} from './mockData';

// 실제 API처럼 딜레이 추가
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const dashboardApi = {
  getAuthTrends: async () => {
    await delay(600);
    return generateAuthTrends();
  },

  getDeviceStatus: async () => {
    await delay(400);
    return generateDeviceStatus();
  },

  getThreatTypes: async () => {
    await delay(500);
    return generateThreatTypes();
  },

  getSummary: async () => {
    await delay(300);
    return {
      totalDevices:  128,
      authSuccess:   1024,
      authFail:      3,
      activeThreats: 7,
    };
  },
};
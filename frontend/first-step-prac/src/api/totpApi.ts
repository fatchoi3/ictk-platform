// src/api/totpApi.ts
import { generateTotpRecords } from './mockData';
import type { TotpRecord, TotpStatus } from '../types/auth';

const MOCK_RECORDS = generateTotpRecords(30);
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const totpApi = {
  getRecords: async (): Promise<TotpRecord[]> => {
    await delay(500);
    return MOCK_RECORDS;
  },

  updateStatus: async (id: string, status: TotpStatus): Promise<TotpRecord> => {
    await delay(400);
    const index = MOCK_RECORDS.findIndex(r => r.id === id);
    if (index === -1) throw new Error('레코드를 찾을 수 없습니다');
    MOCK_RECORDS[index] = { ...MOCK_RECORDS[index], status };
    return MOCK_RECORDS[index];
  },

  revokeRecord: async (id: string): Promise<TotpRecord> => {
    await delay(400);
    return totpApi.updateStatus(id, 'revoked');
  },
};
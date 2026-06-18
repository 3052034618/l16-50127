import client from './client';

export interface UsageData {
  period: string;
  apiCalls: number;
  quota: number;
}

export interface QuotaData {
  plan: string;
  apiCallLimit: number;
  memberLimit: number;
  storageLimit: number;
  currentApiCalls: number;
  currentMembers: number;
  currentStorage: number;
}

export const getUsage = (period: string) =>
  client.get<UsageData>('/metering/usage', { params: { period } });

export const getQuota = () =>
  client.get<QuotaData>('/metering/quota');

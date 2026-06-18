import client from './client';

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  details: string;
  ip: string;
}

export interface AuditLogFilters {
  userId?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface AuditLogResponse {
  items: AuditLog[];
  total: number;
  page: number;
  pageSize: number;
}

export const getAuditLogs = (filters: AuditLogFilters) =>
  client.get<AuditLogResponse>('/audit-logs', { params: filters });

import client from './client';

export interface Invoice {
  id: string;
  period: string;
  amount: number;
  status: string;
  dueDate: string;
  createdAt: string;
}

export interface CurrentBilling {
  periodStart: string;
  periodEnd: string;
  baseCharge: number;
  usageCharge: number;
  totalCharge: number;
  tier: string;
}

export const getInvoices = () =>
  client.get<Invoice[]>('/billing/invoices');

export const getInvoice = (id: string) =>
  client.get<Invoice>(`/billing/invoices/${id}`);

export const getCurrentBilling = () =>
  client.get<CurrentBilling>('/billing/current');

export const settleBilling = () =>
  client.post('/billing/settle');

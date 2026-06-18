import client from './client';

export interface RegisterTenantRequest {
  name: string;
  slug: string;
  adminEmail: string;
  adminPassword: string;
  subdomain: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  plan: string;
  status: string;
  createdAt: string;
}

export const registerTenant = (data: RegisterTenantRequest) =>
  client.post<Tenant>('/tenants', data);

export const getTenant = (id: string) =>
  client.get<Tenant>(`/tenants/${id}`);

export const updateTenant = (id: string, data: Partial<Tenant>) =>
  client.put<Tenant>(`/tenants/${id}`, data);

export const bindSubdomain = (id: string, subdomain: string) =>
  client.post(`/tenants/${id}/subdomain`, { subdomain });

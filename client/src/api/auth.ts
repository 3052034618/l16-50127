import client from './client';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface InviteMemberRequest {
  email: string;
  role: string;
  tenantId: string;
}

export interface AssignRoleRequest {
  memberId: string;
  role: string;
}

export const login = (data: LoginRequest) =>
  client.post<LoginResponse>('/auth/login', data);

export const register = (data: RegisterRequest) =>
  client.post<LoginResponse>('/auth/register', data);

export const inviteMember = (data: InviteMemberRequest) =>
  client.post('/auth/invite', data);

export const assignRole = (data: AssignRoleRequest) =>
  client.post('/auth/assign-role', data);

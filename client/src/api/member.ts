import client from './client';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  joinedAt: string;
}

export const getMembers = () =>
  client.get<Member[]>('/members');

export const getMember = (id: string) =>
  client.get<Member>(`/members/${id}`);

export const removeMember = (id: string) =>
  client.delete(`/members/${id}`);

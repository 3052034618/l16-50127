import { create } from 'zustand';
import { login as apiLogin } from '../api/auth';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface Tenant {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  tenant: Tenant | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setTenant: (tenant: Tenant) => void;
}

const storedToken = localStorage.getItem('token');

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: storedToken,
  tenant: null,
  login: async (email: string, password: string) => {
    const response = await apiLogin({ email, password });
    const { token, user } = response.data;
    localStorage.setItem('token', token);
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, tenant: null });
  },
  setTenant: (tenant: Tenant) => {
    set({ tenant });
  },
}));

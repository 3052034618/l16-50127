import client from './client';

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
}

export const getTheme = () =>
  client.get<ThemeConfig>('/theme');

export const updateTheme = (data: ThemeConfig) =>
  client.put<ThemeConfig>('/theme', data);

export const uploadLogo = (file: File) => {
  const formData = new FormData();
  formData.append('logo', file);
  return client.post<{ url: string }>('/theme/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

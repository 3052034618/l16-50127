import { create } from 'zustand';
import { getTheme, updateTheme as apiUpdateTheme } from '../api/theme';
import type { ThemeConfig as ThemeConfigType } from '../api/theme';

interface ThemeState {
  themeConfig: ThemeConfigType;
  loadTheme: () => Promise<void>;
  applyTheme: (config: ThemeConfigType) => void;
  saveTheme: (config: ThemeConfigType) => Promise<void>;
}

const defaultTheme: ThemeConfigType = {
  primaryColor: '#1677ff',
  secondaryColor: '#52c41a',
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  themeConfig: defaultTheme,
  loadTheme: async () => {
    try {
      const response = await getTheme();
      const config = response.data;
      get().applyTheme(config);
      set({ themeConfig: config });
    } catch {
      get().applyTheme(defaultTheme);
    }
  },
  applyTheme: (config: ThemeConfigType) => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', config.primaryColor);
    root.style.setProperty('--secondary-color', config.secondaryColor);
    set({ themeConfig: config });
  },
  saveTheme: async (config: ThemeConfigType) => {
    await apiUpdateTheme(config);
    get().applyTheme(config);
  },
}));

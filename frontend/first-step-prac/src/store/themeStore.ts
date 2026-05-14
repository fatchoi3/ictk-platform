// src/store/themeStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
  syncWithSystem: () => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      isDark: window.matchMedia('(prefers-color-scheme: dark)').matches,

      setTheme: (theme) => {
        const isDark =
          theme === 'dark' ||
          (theme === 'system' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

        // html에 dark 클래스 적용 (Tailwind dark mode)
        document.documentElement.classList.toggle('dark', isDark);
        set({ theme, isDark });
      },

      syncWithSystem: () => {
        const { theme } = get();
        if (theme === 'system') {
          const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          document.documentElement.classList.toggle('dark', isDark);
          set({ isDark });
        }
      },
    }),
    { name: 'theme-storage' }
  )
);
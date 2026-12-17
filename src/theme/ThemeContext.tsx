import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { mmkvInstance } from '@/store/storage';
import { type AppTheme, DARK_THEME, LIGHT_THEME } from '@/theme/tokens';

const THEME_STORAGE_KEY = 'cooknote-theme-mode';

interface ThemeContextValue {
  theme: AppTheme;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark') => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function loadInitialMode(): 'light' | 'dark' {
  const saved = mmkvInstance.getString(THEME_STORAGE_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'light' | 'dark'>(loadInitialMode);

  const setThemeMode = useCallback((nextMode: 'light' | 'dark') => {
    mmkvInstance.set(THEME_STORAGE_KEY, nextMode);
    setMode(nextMode);
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      mmkvInstance.set(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: mode === 'dark' ? DARK_THEME : LIGHT_THEME,
      isDark: mode === 'dark',
      toggleTheme,
      setThemeMode,
    }),
    [mode, toggleTheme, setThemeMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé à l’intérieur de ThemeProvider.');
  }
  return context;
}

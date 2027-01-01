import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ColorMode, ThemeDefinition, ThemeId } from '../../types';
import { DEFAULT_THEME_ID, isValidThemeId, THEME_MAP, THEME_STORAGE_KEY } from './themes.registry';

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemeDefinition;
  colorMode: ColorMode;
  setTheme: (next: ThemeId) => void;
  toggleLightDark: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToDocument(theme: ThemeDefinition): void {
  document.documentElement.setAttribute('data-theme', theme.id);
  document.documentElement.setAttribute('data-color-mode', theme.mode);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme.themeColorMeta);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidThemeId(saved)) return saved;
    } catch {
      // ignore storage access issues
    }
    const domTheme = document.documentElement.getAttribute('data-theme');
    return isValidThemeId(domTheme) ? domTheme : DEFAULT_THEME_ID;
  });

  const lastLightRef = useRef<ThemeId>(THEME_MAP[themeId].mode === 'light' ? themeId : 'glacier-light');
  const lastDarkRef = useRef<ThemeId>(THEME_MAP[themeId].mode === 'dark' ? themeId : 'midnight-azure');

  const theme = THEME_MAP[themeId];

  useEffect(() => {
    applyThemeToDocument(theme);
    if (theme.mode === 'light') {
      lastLightRef.current = theme.id;
    } else {
      lastDarkRef.current = theme.id;
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeId(next);
  }, []);

  const toggleLightDark = useCallback(() => {
    setThemeId((prev) => {
      const currentMode = THEME_MAP[prev].mode;
      return currentMode === 'light' ? lastDarkRef.current : lastLightRef.current;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeId,
      theme,
      colorMode: theme.mode,
      setTheme,
      toggleLightDark,
    }),
    [themeId, theme, setTheme, toggleLightDark],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { palette, ColorScheme } from './colors';

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 22, xxl: 28 };
export const radius = { sm: 12, md: 16, lg: 20, xl: 26, pill: 999 };
export const font = {
  // Sora para títulos, Plus Jakarta Sans para interface.
  display: 'Sora_700Bold',
  displayBold: 'Sora_800ExtraBold',
  body: 'PlusJakartaSans_500Medium',
  bodyBold: 'PlusJakartaSans_700Bold',
};

type Mode = 'light' | 'dark' | 'system';

type ThemeValue = {
  c: ColorScheme;
  isDark: boolean;
  mode: Mode;
  setMode: (m: Mode) => void;
  toggle: () => void;
};

const ThemeCtx = createContext<ThemeValue | null>(null);
const STORAGE_KEY = '@trackwise/theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<Mode>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === 'light' || v === 'dark' || v === 'system') setModeState(v);
    });
  }, []);

  const setMode = (m: Mode) => {
    setModeState(m);
    AsyncStorage.setItem(STORAGE_KEY, m).catch(() => {});
  };

  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';

  const value = useMemo<ThemeValue>(
    () => ({
      c: isDark ? palette.dark : palette.light,
      isDark,
      mode,
      setMode,
      toggle: () => setMode(isDark ? 'light' : 'dark'),
    }),
    [isDark, mode],
  );

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error('useTheme deve ser usado dentro de <ThemeProvider>');
  return ctx;
}

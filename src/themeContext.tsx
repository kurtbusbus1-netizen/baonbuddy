import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { AccentKey, ACCENTS, DEFAULT_ACCENT, DEFAULT_MODE, makeTheme, Theme, ThemeMode } from './theme';

const KEY = 'baonbuddy:theme';
const MODES: ThemeMode[] = ['system', 'light', 'dark'];

type Ctx = Theme & {
  /** What the user picked: follow the phone, or force light / dark. */
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  setAccent: (a: AccentKey) => void;
  /** False until the saved choice has been read from the device. */
  ready: boolean;
};

const ThemeContext = createContext<Ctx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(DEFAULT_MODE);
  const [accent, setAccentState] = useState<AccentKey>(DEFAULT_ACCENT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const saved = raw ? JSON.parse(raw) : null;
        if (saved && MODES.includes(saved.mode)) setModeState(saved.mode);
        if (saved && ACCENTS.some((a) => a.key === saved.accent)) setAccentState(saved.accent);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const save = (m: ThemeMode, a: AccentKey) => AsyncStorage.setItem(KEY, JSON.stringify({ mode: m, accent: a })).catch(() => {});
  const setMode = useCallback(
    (m: ThemeMode) => {
      setModeState(m);
      save(m, accent);
    },
    [accent],
  );
  const setAccent = useCallback(
    (a: AccentKey) => {
      setAccentState(a);
      save(mode, a);
    },
    [mode],
  );

  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const value = useMemo(() => ({ ...makeTheme(dark, accent), mode, setMode, setAccent, ready }), [dark, accent, mode, setMode, setAccent, ready]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

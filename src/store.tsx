import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { Action, computeStats, emptyState, hydrate, reducer, State, STORAGE_VERSION } from './logic';
import { dayKey } from './utils';

export type { Expense, Goal, SavingsEntry, State } from './logic';

const STORAGE_KEY = 'baonbuddy:v1';

type Ctx = { state: State; dispatch: React.Dispatch<Action> };
const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, emptyState);
  const latest = useRef(state);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load once on start. Damaged data is cleaned up by hydrate() instead of crashing.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => dispatch({ type: 'load', state: raw ? hydrate(JSON.parse(raw)) : {} }))
      .catch(() => dispatch({ type: 'load', state: {} }));
  }, []);

  // Save shortly after each change (debounced), and right away when the app goes to the background.
  useEffect(() => {
    const flush = () => {
      if (!dirty.current) return;
      dirty.current = false;
      const { loaded: _loaded, ...persist } = latest.current;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, ...persist })).catch(() => {});
    };
    if (state.loaded && latest.current !== state && latest.current.loaded) {
      dirty.current = true;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, 250);
    }
    latest.current = state;
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') flush();
    });
    return () => sub.remove();
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** Today's date key. Updates when the day changes or the app comes back to the foreground, so "today" is never stale. */
export function useToday() {
  const [key, setKey] = useState(() => dayKey());
  useEffect(() => {
    const check = () => setKey(dayKey());
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') check();
    });
    const t = setInterval(check, 60_000);
    return () => {
      sub.remove();
      clearInterval(t);
    };
  }, []);
  return key;
}

/** Derived numbers used across screens. */
export function useStats() {
  const { state } = useStore();
  const today = useToday();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `today` forces a recompute at midnight
  return useMemo(() => computeStats(state, new Date()), [state, today]);
}

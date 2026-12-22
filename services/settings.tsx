import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { DEFAULT_CURRENCY_CODE, STORAGE_KEYS } from '../constants';
import { AppSettings } from '../types';

import { readJSON, writeJSON } from './storage';

const DEFAULT_SETTINGS: AppSettings = {
  currencyCode: DEFAULT_CURRENCY_CODE,
  hideAmounts: true,
  onboardingDismissed: false,
};

async function get(): Promise<AppSettings> {
  const stored = await readJSON<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

async function update(updates: Partial<AppSettings>): Promise<AppSettings> {
  const current = await get();
  const next = { ...current, ...updates };
  await writeJSON(STORAGE_KEYS.SETTINGS, next);
  return next;
}

async function reset(): Promise<void> {
  await writeJSON(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export const settingsService = { get, update, reset };

interface SettingsContextValue {
  settings: AppSettings;
  loading: boolean;
  refresh: () => Promise<void>;
  setCurrencyCode: (currencyCode: string) => Promise<AppSettings>;
  setHideAmounts: (hideAmounts: boolean) => Promise<AppSettings>;
  setOnboardingDismissed: (dismissed: boolean) => Promise<AppSettings>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await settingsService.get();
    setSettings(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setCurrencyCode = useCallback(async (currencyCode: string) => {
    const next = await settingsService.update({ currencyCode });
    setSettings(next);
    return next;
  }, []);

  const setHideAmounts = useCallback(async (hideAmounts: boolean) => {
    const next = await settingsService.update({ hideAmounts });
    setSettings(next);
    return next;
  }, []);

  const setOnboardingDismissed = useCallback(async (dismissed: boolean) => {
    const next = await settingsService.update({ onboardingDismissed: dismissed });
    setSettings(next);
    return next;
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, loading, refresh, setCurrencyCode, setHideAmounts, setOnboardingDismissed }),
    [settings, loading, refresh, setCurrencyCode, setHideAmounts, setOnboardingDismissed]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}

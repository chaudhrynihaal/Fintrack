import { useCallback, useEffect, useState } from 'react';

import { DEFAULT_CURRENCY_CODE, STORAGE_KEYS } from '../constants';
import { AppSettings } from '../types';

import { readJSON, writeJSON } from './storage';

const DEFAULT_SETTINGS: AppSettings = { currencyCode: DEFAULT_CURRENCY_CODE };

async function get(): Promise<AppSettings> {
  return readJSON<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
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

export function useSettings() {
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

  const setCurrencyCode = useCallback(
    async (currencyCode: string) => {
      const next = await settingsService.update({ currencyCode });
      setSettings(next);
      return next;
    },
    []
  );

  return { settings, loading, refresh, setCurrencyCode };
}

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { STORAGE_KEYS } from '../constants';

import { readJSON, writeJSON } from './storage';

// Placeholder entitlement store, backed by local storage only. There is no real billing behind
// this yet — setSubscribed() is called directly from the Paywall screen's "Subscribe" button and
// from the dev-only toggle in Settings. When RevenueCat is integrated, this provider's internals
// get swapped for real purchase/entitlement state while keeping the same isSubscribed/refresh
// shape, so screens gating features on isSubscribed shouldn't need to change.
interface StoredSubscriptionState {
  isSubscribed: boolean;
}

const DEFAULT_STATE: StoredSubscriptionState = { isSubscribed: false };

async function get(): Promise<StoredSubscriptionState> {
  const stored = await readJSON<Partial<StoredSubscriptionState>>(STORAGE_KEYS.SUBSCRIPTION, DEFAULT_STATE);
  return { ...DEFAULT_STATE, ...stored };
}

async function setSubscribed(isSubscribed: boolean): Promise<StoredSubscriptionState> {
  const next = { isSubscribed };
  await writeJSON(STORAGE_KEYS.SUBSCRIPTION, next);
  return next;
}

export const subscriptionService = { get, setSubscribed };

interface SubscriptionContextValue {
  isSubscribed: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  setSubscribed: (value: boolean) => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await subscriptionService.get();
    setIsSubscribed(data.isSubscribed);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setSubscribed = useCallback(async (value: boolean) => {
    const next = await subscriptionService.setSubscribed(value);
    setIsSubscribed(next.isSubscribed);
  }, []);

  const value = useMemo<SubscriptionContextValue>(
    () => ({ isSubscribed, loading, refresh, setSubscribed }),
    [isSubscribed, loading, refresh, setSubscribed]
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return ctx;
}

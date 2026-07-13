import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { STORAGE_KEYS } from '../constants';
import { BankNotificationPayload, BankNotificationStatus, StoredBankNotification } from '../types';

import { generateId } from './id';
import { readJSON, writeJSON } from './storage';

async function getAll(): Promise<StoredBankNotification[]> {
  return readJSON<StoredBankNotification[]>(STORAGE_KEYS.BANK_NOTIFICATIONS, []);
}

async function saveAll(notifications: StoredBankNotification[]): Promise<void> {
  await writeJSON(STORAGE_KEYS.BANK_NOTIFICATIONS, notifications);
}

async function add(payload: BankNotificationPayload): Promise<StoredBankNotification> {
  const notifications = await getAll();
  const notification: StoredBankNotification = {
    id: generateId(),
    payload,
    receivedAt: new Date().toISOString(),
    status: 'pending',
  };
  await saveAll([notification, ...notifications]);
  return notification;
}

async function setStatus(id: string, status: BankNotificationStatus): Promise<void> {
  const notifications = await getAll();
  await saveAll(notifications.map((n) => (n.id === id ? { ...n, status } : n)));
}

async function remove(id: string): Promise<void> {
  const notifications = await getAll();
  await saveAll(notifications.filter((n) => n.id !== id));
}

async function clearAll(): Promise<void> {
  await writeJSON(STORAGE_KEYS.BANK_NOTIFICATIONS, []);
}

export const bankNotificationsService = { getAll, add, setStatus, remove, clearAll };

export function useBankNotifications() {
  const [notifications, setNotifications] = useState<StoredBankNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await bankNotificationsService.getAll();
    setNotifications(
      [...data].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  const markConfirmed = useCallback(
    async (id: string) => {
      await bankNotificationsService.setStatus(id, 'confirmed');
      await refresh();
    },
    [refresh]
  );

  const markDiscarded = useCallback(
    async (id: string) => {
      await bankNotificationsService.setStatus(id, 'discarded');
      await refresh();
    },
    [refresh]
  );

  const removeNotification = useCallback(
    async (id: string) => {
      await bankNotificationsService.remove(id);
      await refresh();
    },
    [refresh]
  );

  const pendingCount = useMemo(
    () => notifications.filter((n) => n.status === 'pending').length,
    [notifications]
  );

  return { notifications, loading, refresh, markConfirmed, markDiscarded, removeNotification, pendingCount };
}

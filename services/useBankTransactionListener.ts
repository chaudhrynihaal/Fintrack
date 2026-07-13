import { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { bankNotificationsService } from './bankNotifications';
import { BankNotificationPayload, RootStackParamList } from '../types';

function extractPayload(data: unknown): BankNotificationPayload | null {
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  if (typeof record.amount !== 'string') return null;

  return {
    amount: record.amount,
    type: record.type === 'credit' ? 'credit' : 'debit',
    description: typeof record.description === 'string' ? record.description : '',
    date: typeof record.date === 'string' ? record.date : '',
    time: typeof record.time === 'string' ? record.time : '',
    bank: typeof record.bank === 'string' ? record.bank : undefined,
  };
}

export function useBankTransactionListener(
  navigationRef: NavigationContainerRefWithCurrent<RootStackParamList>
) {
  const handledIds = useRef(new Set<string>());

  useEffect(() => {
    const store = async (identifier: string, payload: BankNotificationPayload | null) => {
      if (!payload || handledIds.current.has(identifier)) return;
      handledIds.current.add(identifier);
      await bankNotificationsService.add(payload);
    };

    const openInbox = () => {
      if (navigationRef.isReady()) {
        navigationRef.navigate('Tabs', { screen: 'Notifications' });
      }
    };

    Notifications.getLastNotificationResponseAsync().then(async (response) => {
      if (!response) return;
      await store(
        response.notification.request.identifier,
        extractPayload(response.notification.request.content.data)
      );
      openInbox();
    });

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      if (AppState.currentState !== 'active') return;
      store(notification.request.identifier, extractPayload(notification.request.content.data));
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener(async (response) => {
      await store(
        response.notification.request.identifier,
        extractPayload(response.notification.request.content.data)
      );
      openInbox();
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [navigationRef]);
}

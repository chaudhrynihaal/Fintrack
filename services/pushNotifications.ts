import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const isBankTransaction = Boolean(notification.request.content.data?.amount);
    return {
      shouldShowBanner: !isBankTransaction,
      shouldShowList: !isBankTransaction,
      shouldPlaySound: !isBankTransaction,
      shouldSetBadge: false,
    };
  },
});

export type PushTokenStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unsupported' | 'error';

interface PushTokenState {
  token: string | null;
  status: PushTokenStatus;
  error: string | null;
}

async function requestPushToken(): Promise<PushTokenState> {
  if (!Device.isDevice) {
    return { token: null, status: 'unsupported', error: 'Push notifications require a physical device.' };
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return { token: null, status: 'denied', error: 'Notification permission was not granted.' };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) {
    return {
      token: null,
      status: 'error',
      error: 'No EAS project is configured yet. Run "eas init" to link this app to an Expo project.',
    };
  }

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return { token: data, status: 'granted', error: null };
  } catch (err) {
    return {
      token: null,
      status: 'error',
      error: err instanceof Error ? err.message : 'Failed to get push token.',
    };
  }
}

export function usePushToken() {
  const [state, setState] = useState<PushTokenState>({ token: null, status: 'idle', error: null });

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'requesting' }));
    const result = await requestPushToken();
    setState(result);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...state, refresh };
}

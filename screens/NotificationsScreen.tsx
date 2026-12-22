import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BankNotificationListItem, EmptyState } from '../components';
import { useBankNotifications, useSettings } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
import { StackScreenProps } from '../types';

type Props = StackScreenProps<'Notifications'>;

export default function NotificationsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { notifications, loading, refresh, removeNotification } = useBankNotifications();
  const { settings } = useSettings();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color={theme.text.primary} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text.primary }]}>Notifications</Text>
        <View style={{ width: 26 }} />
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        onRefresh={refresh}
        refreshing={loading}
        renderItem={({ item }) => (
          <BankNotificationListItem
            notification={item}
            currencyCode={settings.currencyCode}
            onPress={() => navigation.navigate('ConfirmBankTransaction', { notificationId: item.id, payload: item.payload })}
            onDelete={() => removeNotification(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title="No notifications yet"
            message="Bank transaction alerts will show up here for you to review."
          />
        }
        contentContainerStyle={notifications.length === 0 ? styles.emptyContent : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    flex: 1,
    textAlign: 'center',
  },
  emptyContent: {
    flexGrow: 1,
  },
});

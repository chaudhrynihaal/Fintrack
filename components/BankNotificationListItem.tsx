import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { formatCurrency } from '../services';
import { StoredBankNotification } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

interface BankNotificationListItemProps {
  notification: StoredBankNotification;
  currencyCode: string;
  onPress: () => void;
  onDelete: () => void;
}

const STATUS_LABEL: Record<StoredBankNotification['status'], string> = {
  pending: 'Pending',
  confirmed: 'Added',
  discarded: 'Discarded',
};

export default function BankNotificationListItem({
  notification,
  currencyCode,
  onPress,
  onDelete,
}: BankNotificationListItemProps) {
  const { theme } = useTheme();
  const swipeableRef = useRef<Swipeable>(null);
  const { payload, status } = notification;
  const isPending = status === 'pending';
  const isIncome = payload.type === 'credit';

  const statusColor =
    status === 'pending' ? theme.status.warning : status === 'confirmed' ? theme.status.income : theme.text.muted;

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>) => {
    const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });

    return (
      <Animated.View style={{ transform: [{ translateX }] }}>
        <Pressable
          onPress={() => {
            swipeableRef.current?.close();
            onDelete();
          }}
          style={[styles.deleteAction, { backgroundColor: theme.status.expense }]}
        >
          <Ionicons name="trash" size={20} color={theme.text.inverse} />
        </Pressable>
      </Animated.View>
    );
  };

  const content = (
    <View style={[styles.row, { backgroundColor: theme.background.card, borderBottomColor: theme.divider }]}>
      <View style={styles.details}>
        <View style={styles.topRow}>
          <Text style={[styles.bank, { color: theme.text.primary }]} numberOfLines={1}>
            {payload.bank || 'Bank Transaction'}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}22` }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{STATUS_LABEL[status]}</Text>
          </View>
        </View>
        {payload.description ? (
          <Text style={[styles.description, { color: theme.text.secondary }]} numberOfLines={1}>
            {payload.description}
          </Text>
        ) : null}
        <Text style={[styles.date, { color: theme.text.muted }]}>
          {payload.date}
          {payload.time ? ` · ${payload.time}` : ''}
        </Text>
      </View>
      <Text style={[styles.amount, { color: isIncome ? theme.status.income : theme.status.expense }]}>
        {isIncome ? '+' : '-'}
        {formatCurrency(parseFloat(payload.amount.replace(/[^0-9.-]/g, '')) || 0, currencyCode)}
      </Text>
    </View>
  );

  if (!isPending) {
    return (
      <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
        {content}
      </Swipeable>
    );
  }

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <Pressable onPress={onPress}>{content}</Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  details: {
    flex: 1,
    gap: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bank: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    flexShrink: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  description: {
    fontSize: fontSize.sm,
  },
  date: {
    fontSize: fontSize.xs,
  },
  amount: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  deleteAction: {
    width: 80,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

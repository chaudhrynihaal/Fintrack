import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { formatCurrency, formatShortDate } from '../services';
import { LedgerEntry } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

interface LedgerEntryListItemProps {
  entry: LedgerEntry;
  currencyCode: string;
  onToggleSettled: () => void;
  onDelete: () => void;
  onPress: () => void;
}

export default function LedgerEntryListItem({
  entry,
  currencyCode,
  onToggleSettled,
  onDelete,
  onPress,
}: LedgerEntryListItemProps) {
  const { theme } = useTheme();
  const swipeableRef = useRef<Swipeable>(null);

  const isOwedToMe = entry.direction === 'they_owe';
  const amountColor = isOwedToMe ? theme.status.income : theme.status.expense;

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>) => {
    const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [160, 0] });

    return (
      <Animated.View style={[styles.actions, { transform: [{ translateX }] }]}>
        <Pressable
          onPress={() => {
            swipeableRef.current?.close();
            onToggleSettled();
          }}
          style={[styles.actionButton, { backgroundColor: theme.status.income }]}
        >
          <Ionicons name={entry.settled ? 'refresh' : 'checkmark'} size={20} color={theme.text.inverse} />
        </Pressable>
        <Pressable
          onPress={() => {
            swipeableRef.current?.close();
            onDelete();
          }}
          style={[styles.actionButton, { backgroundColor: theme.status.expense }]}
        >
          <Ionicons name="trash" size={20} color={theme.text.inverse} />
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <Pressable
        onPress={onPress}
        style={[styles.row, { backgroundColor: theme.background.card, borderBottomColor: theme.divider }]}
      >
        <View style={styles.details}>
          <Text style={[styles.direction, { color: theme.text.primary }]}>
            {isOwedToMe ? 'Receivable' : 'Payable'}
          </Text>
          {entry.note ? (
            <Text style={[styles.note, { color: theme.text.muted }]} numberOfLines={1}>
              {entry.note}
            </Text>
          ) : null}
          <Text style={[styles.date, { color: theme.text.muted }]}>{formatShortDate(entry.date)}</Text>
        </View>
        <View style={styles.amountColumn}>
          <Text style={[styles.amount, { color: entry.settled ? theme.text.muted : amountColor }]}>
            {formatCurrency(entry.amount, currencyCode)}
          </Text>
          {entry.settled ? (
            <Pressable
              onPress={onToggleSettled}
              hitSlop={6}
              style={[styles.settledBadge, { backgroundColor: theme.background.secondary }]}
            >
              <Text style={[styles.settledText, { color: theme.text.muted }]}>Settled</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={onToggleSettled}
              hitSlop={6}
              style={[styles.markButton, { borderColor: theme.status.income }]}
            >
              <Ionicons name="checkmark" size={12} color={theme.status.income} />
              <Text style={[styles.markButtonText, { color: theme.status.income }]}>
                {isOwedToMe ? 'Mark Received' : 'Mark Paid'}
              </Text>
            </Pressable>
          )}
        </View>
      </Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  details: {
    flex: 1,
    gap: 2,
  },
  direction: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  note: {
    fontSize: fontSize.sm,
  },
  date: {
    fontSize: fontSize.xs,
  },
  amountColumn: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  amount: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  settledBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
  },
  settledText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  markButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  markButtonText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  actions: {
    flexDirection: 'row',
    width: 160,
  },
  actionButton: {
    width: 80,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

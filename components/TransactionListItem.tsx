import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { Category, Transaction } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

import AmountText from './AmountText';
import CategoryIcon from './CategoryIcon';

interface TransactionListItemProps {
  transaction: Transaction;
  category: Category | undefined;
  currencyCode: string;
  onPress: () => void;
  onDelete: () => void;
}

export default function TransactionListItem({
  transaction,
  category,
  currencyCode,
  onPress,
  onDelete,
}: TransactionListItemProps) {
  const { theme } = useTheme();
  const swipeableRef = useRef<Swipeable>(null);

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>) => {
    const translateX = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [80, 0],
    });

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

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <Pressable
        onPress={onPress}
        style={[styles.row, { backgroundColor: theme.background.card, borderBottomColor: theme.divider }]}
      >
        <CategoryIcon category={category} size={40} />
        <View style={styles.details}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: theme.text.primary }]} numberOfLines={1}>
              {category?.name ?? 'Other'}
            </Text>
            {transaction.bank ? (
              <View style={[styles.bankTag, { backgroundColor: theme.background.secondary }]}>
                <Text style={[styles.bankTagText, { color: theme.text.secondary }]} numberOfLines={1}>
                  {transaction.bank}
                </Text>
              </View>
            ) : null}
          </View>
          {transaction.note ? (
            <Text style={[styles.note, { color: theme.text.muted }]} numberOfLines={1}>
              {transaction.note}
            </Text>
          ) : null}
        </View>
        <AmountText amount={transaction.amount} type={transaction.type} currencyCode={currencyCode} size="md" />
      </Pressable>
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
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    flexShrink: 1,
  },
  bankTag: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
    borderRadius: 4,
  },
  bankTagText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  note: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  deleteAction: {
    width: 80,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
});

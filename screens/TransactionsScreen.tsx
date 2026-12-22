import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, SectionHeader, TransactionListItem } from '../components';
import {
  groupTransactionsByDate,
  isSameMonth,
  toDateKey,
  useCategories,
  useSettings,
  useSubscription,
  useTransactions,
} from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { TabScreenProps } from '../types';

import { useTransactionFilters } from './TransactionFilterContext';

type Props = TabScreenProps<'Transactions'>;

export default function TransactionsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { transactions, loading, removeTransaction, refresh } = useTransactions();
  const { categories, refresh: refreshCategories } = useCategories();
  const { settings } = useSettings();
  const { filters } = useTransactionFilters();
  const { isSubscribed } = useSubscription();
  const now = useMemo(() => new Date(), []);

  useFocusEffect(
    useCallback(() => {
      refresh();
      refreshCategories();
    }, [refresh, refreshCategories])
  );

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (!isSubscribed && !isSameMonth(t.date, now)) return false;
      if (filters.categoryIds.length > 0 && !filters.categoryIds.includes(t.categoryId)) return false;
      if (filters.startDate && t.date < toDateKey(filters.startDate)) return false;
      if (filters.endDate && t.date > toDateKey(filters.endDate)) return false;
      return true;
    });
  }, [transactions, filters, isSubscribed, now]);

  const sections = useMemo(() => groupTransactionsByDate(filteredTransactions), [filteredTransactions]);

  const hasActiveFilters = filters.categoryIds.length > 0 || filters.startDate || filters.endDate;

  const hasHiddenHistory = useMemo(
    () => !isSubscribed && transactions.some((t) => !isSameMonth(t.date, now)),
    [transactions, isSubscribed, now]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Transactions</Text>
        <View style={styles.headerActions}>
          <Pressable onPress={() => navigation.navigate('FilterTransactions')} hitSlop={12} style={styles.headerButton}>
            <Ionicons name="filter" size={22} color={hasActiveFilters ? theme.accent : theme.text.secondary} />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('AddTransaction')}
            hitSlop={12}
            style={[styles.addButton, { backgroundColor: theme.accent }]}
          >
            <Ionicons name="add" size={22} color={theme.text.inverse} />
          </Pressable>
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        onRefresh={refresh}
        refreshing={loading}
        renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
        renderItem={({ item }) => (
          <TransactionListItem
            transaction={item}
            category={categoryById.get(item.categoryId)}
            currencyCode={settings.currencyCode}
            onPress={() => navigation.navigate('AddTransaction', { transactionId: item.id })}
            onDelete={() => removeTransaction(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="swap-vertical"
            title={hasActiveFilters ? 'No matching transactions' : 'No transactions yet'}
            message={
              hasActiveFilters ? 'Try adjusting your filters.' : 'Tap the + button to add your first transaction.'
            }
          />
        }
        ListFooterComponent={
          hasHiddenHistory ? (
            <Pressable
              onPress={() => navigation.navigate('Paywall')}
              style={[styles.historyLock, { backgroundColor: theme.background.card, borderColor: theme.border }]}
            >
              <Ionicons name="lock-closed-outline" size={18} color={theme.accent} />
              <Text style={[styles.historyLockText, { color: theme.text.primary }]}>
                Unlock Premium to see transactions from before this month
              </Text>
            </Pressable>
          ) : null
        }
        contentContainerStyle={sections.length === 0 ? styles.emptyContent : undefined}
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
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerButton: {
    padding: spacing.xs,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContent: {
    flexGrow: 1,
  },
  historyLock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  historyLockText: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
});

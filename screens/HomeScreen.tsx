import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Card,
  CategoryBreakdownChart,
  EmptyState,
  FloatingActionButton,
  GettingStartedCard,
  TransactionListItem,
} from '../components';
import {
  computeBreakdown,
  formatCurrency,
  isSameMonth,
  useBankNotifications,
  useBudgets,
  useCategories,
  useLedger,
  useSettings,
  useSubscription,
  useTransactions,
} from '../services';
import { CategoryBreakdownRow, TabScreenProps } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

type Props = TabScreenProps<'Home'>;

const RECENT_COUNT = 5;

export default function HomeScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { transactions, removeTransaction, refresh: refreshTransactions } = useTransactions();
  const { categories, refresh: refreshCategories } = useCategories();
  const { settings, setOnboardingDismissed } = useSettings();
  const { pendingCount } = useBankNotifications();
  const { budgets } = useBudgets();
  const { people } = useLedger();
  const { isSubscribed } = useSubscription();
  const [revealedAmounts, setRevealedAmounts] = useState<Record<string, boolean>>({});
  const toggleAmountRevealed = useCallback((key: string) => {
    setRevealedAmounts((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);
  const isMasked = useCallback(
    (key: string) => settings.hideAmounts && !revealedAmounts[key],
    [settings.hideAmounts, revealedAmounts]
  );

  useFocusEffect(
    useCallback(() => {
      refreshTransactions();
      refreshCategories();
    }, [refreshTransactions, refreshCategories])
  );

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const now = useMemo(() => new Date(), []);
  const monthLabel = useMemo(() => now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), [now]);

  const monthTransactions = useMemo(
    () => transactions.filter((t) => isSameMonth(t.date, now)),
    [transactions, now]
  );

  const totalIncome = useMemo(
    () => monthTransactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
    [monthTransactions]
  );
  const totalExpense = useMemo(
    () => monthTransactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
    [monthTransactions]
  );
  const totalSaving = useMemo(
    () => monthTransactions.filter((t) => t.type === 'saving').reduce((sum, t) => sum + t.amount, 0),
    [monthTransactions]
  );
  const totalSavingDeducted = useMemo(
    () =>
      monthTransactions
        .filter((t) => t.type === 'saving' && t.deductFromBalance !== false)
        .reduce((sum, t) => sum + t.amount, 0),
    [monthTransactions]
  );
  const balance = totalIncome - totalExpense - totalSavingDeducted;

  const expenseBreakdown = useMemo(
    () => computeBreakdown(monthTransactions, 'expense', categoryById),
    [monthTransactions, categoryById]
  );
  const incomeBreakdown = useMemo(
    () => computeBreakdown(monthTransactions, 'income', categoryById),
    [monthTransactions, categoryById]
  );
  const savingBreakdown = useMemo(
    () => computeBreakdown(monthTransactions, 'saving', categoryById),
    [monthTransactions, categoryById]
  );

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, RECENT_COUNT),
    [transactions]
  );

  const onboardingTasks = useMemo(
    () => [
      {
        key: 'transaction',
        label: 'Add your first transaction',
        done: transactions.length > 0,
        onPress: () => navigation.navigate('AddTransaction'),
      },
      {
        key: 'budget',
        label: 'Set a budget for a category',
        done: budgets.length > 0,
        onPress: () => navigation.navigate('Budgets'),
      },
      {
        key: 'ledger',
        label: 'Add someone to your Ledger',
        done: people.length > 0,
        onPress: () => navigation.navigate(isSubscribed ? 'AddPerson' : 'Paywall'),
      },
    ],
    [transactions.length, budgets.length, people.length, isSubscribed, navigation]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={[styles.month, { color: theme.text.secondary }]}>{monthLabel}</Text>
        <Pressable onPress={() => navigation.navigate('Notifications')} hitSlop={12} style={styles.bellButton}>
          <Ionicons name="notifications-outline" size={24} color={theme.text.primary} />
          {pendingCount > 0 && (
            <View style={[styles.bellBadge, { backgroundColor: theme.status.expense, borderColor: theme.background.primary }]}>
              <Text style={styles.bellBadgeText}>{pendingCount > 9 ? '9+' : pendingCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {!settings.onboardingDismissed && (
          <GettingStartedCard tasks={onboardingTasks} onDismiss={() => setOnboardingDismissed(true)} />
        )}

        <Pressable onPress={() => toggleAmountRevealed('balance')} disabled={!settings.hideAmounts}>
          <Text style={[styles.balance, { color: balance >= 0 ? theme.status.income : theme.status.expense }]}>
            {isMasked('balance') ? '••••••' : formatCurrency(balance, settings.currencyCode)}
          </Text>
        </Pressable>
        <Text style={[styles.balanceLabel, { color: theme.text.muted }]}>
          {settings.hideAmounts ? 'Balance this month · tap to reveal' : 'Balance this month'}
        </Text>

        <View style={styles.summaryRow}>
          <Pressable
            style={styles.summaryCardWrapper}
            onPress={() => navigation.navigate('CategoryBreakdown', { type: 'income' })}
          >
            <Card style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <Ionicons name="arrow-down-circle" size={16} color={theme.status.income} />
                <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Income</Text>
              </View>
              <Text style={[styles.summaryAmount, { color: theme.status.income }]} numberOfLines={1} adjustsFontSizeToFit>
                {isMasked('income') ? '••••' : formatCurrency(totalIncome, settings.currencyCode)}
              </Text>
            </Card>
          </Pressable>
          <Pressable
            style={styles.summaryCardWrapper}
            onPress={() => navigation.navigate('CategoryBreakdown', { type: 'expense' })}
          >
            <Card style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <Ionicons name="arrow-up-circle" size={16} color={theme.status.expense} />
                <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Expenses</Text>
              </View>
              <Text style={[styles.summaryAmount, { color: theme.status.expense }]} numberOfLines={1} adjustsFontSizeToFit>
                {isMasked('expense') ? '••••' : formatCurrency(totalExpense, settings.currencyCode)}
              </Text>
            </Card>
          </Pressable>
          <Pressable
            style={styles.summaryCardWrapper}
            onPress={() => navigation.navigate('CategoryBreakdown', { type: 'saving' })}
          >
            <Card style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <Ionicons name="trending-up" size={16} color={theme.status.saving} />
                <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Savings</Text>
              </View>
              <Text style={[styles.summaryAmount, { color: theme.status.saving }]} numberOfLines={1} adjustsFontSizeToFit>
                {isMasked('saving') ? '••••' : formatCurrency(totalSaving, settings.currencyCode)}
              </Text>
            </Card>
          </Pressable>
        </View>

        <BreakdownSection
          title="Spending by Category"
          rows={expenseBreakdown}
          currencyCode={settings.currencyCode}
          emptyMessage="Add an expense to see the breakdown."
          onPress={() => navigation.navigate('CategoryBreakdown', { type: 'expense' })}
        />
        <BreakdownSection
          title="Income by Category"
          rows={incomeBreakdown}
          currencyCode={settings.currencyCode}
          emptyMessage="Add income to see the breakdown."
          revealable={settings.hideAmounts}
          revealed={!isMasked('income')}
          onToggleReveal={() => toggleAmountRevealed('income')}
          onPress={() => navigation.navigate('CategoryBreakdown', { type: 'income' })}
        />
        <BreakdownSection
          title="Savings by Category"
          rows={savingBreakdown}
          currencyCode={settings.currencyCode}
          emptyMessage="Add a savings transaction to see the breakdown."
          revealable={settings.hideAmounts}
          revealed={!isMasked('saving')}
          onToggleReveal={() => toggleAmountRevealed('saving')}
          onPress={() => navigation.navigate('CategoryBreakdown', { type: 'saving' })}
        />

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.text.primary }]}>Recent Transactions</Text>
          <Pressable onPress={() => navigation.navigate('Transactions')}>
            <Text style={[styles.seeAll, { color: theme.accent }]}>See All</Text>
          </Pressable>
        </View>
        {recentTransactions.length > 0 ? (
          <Card style={styles.recentCard}>
            {recentTransactions.map((t) => (
              <TransactionListItem
                key={t.id}
                transaction={t}
                category={categoryById.get(t.categoryId)}
                currencyCode={settings.currencyCode}
                onPress={() => navigation.navigate('AddTransaction', { transactionId: t.id })}
                onDelete={() => removeTransaction(t.id)}
              />
            ))}
          </Card>
        ) : (
          <Card style={styles.recentCard}>
            <EmptyState icon="swap-vertical" title="No transactions yet" message="Tap the + button to get started." />
          </Card>
        )}
      </ScrollView>

      <FloatingActionButton onPress={() => navigation.navigate('AddTransaction')} />
    </SafeAreaView>
  );
}

interface BreakdownSectionProps {
  title: string;
  rows: CategoryBreakdownRow[];
  currencyCode: string;
  emptyMessage: string;
  revealable?: boolean;
  revealed?: boolean;
  onToggleReveal?: () => void;
  onPress: () => void;
}

function BreakdownSection({
  title,
  rows,
  currencyCode,
  emptyMessage,
  revealable,
  revealed,
  onToggleReveal,
  onPress,
}: BreakdownSectionProps) {
  const { theme } = useTheme();
  const isHidden = revealable && !revealed;
  const subject = title.replace(' by Category', '');

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text.primary }]}>{title}</Text>
        {revealable && rows.length > 0 && onToggleReveal && (
          <Pressable onPress={onToggleReveal} hitSlop={12} style={styles.revealButton}>
            <Ionicons name={revealed ? 'eye-off-outline' : 'eye-outline'} size={18} color={theme.text.secondary} />
            <Text style={[styles.revealLabel, { color: theme.text.secondary }]}>{revealed ? 'Hide' : 'Show'}</Text>
          </Pressable>
        )}
      </View>
      {rows.length === 0 ? (
        <Card style={styles.breakdownCard}>
          <EmptyState icon="pie-chart-outline" title="Nothing yet" message={emptyMessage} />
        </Card>
      ) : isHidden ? (
        <Pressable onPress={onToggleReveal}>
          <Card style={styles.breakdownCard}>
            <EmptyState
              icon="eye-off-outline"
              title={`${subject} hidden`}
              message={`Tap to view your ${subject.toLowerCase()} breakdown.`}
            />
          </Card>
        </Pressable>
      ) : (
        <Pressable onPress={onPress}>
          <Card style={styles.breakdownCard}>
            <CategoryBreakdownChart rows={rows} currencyCode={currencyCode} />
          </Card>
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl + 80,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  bellButton: {
    padding: spacing.xs,
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: fontWeight.bold,
  },
  month: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  balance: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.heavy,
    marginTop: spacing.xs,
  },
  balanceLabel: {
    fontSize: fontSize.sm,
    marginBottom: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  summaryCardWrapper: {
    flex: 1,
  },
  summaryCard: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  summaryAmount: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  seeAll: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  revealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  revealLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  breakdownCard: {
    marginBottom: spacing.xl,
  },
  recentCard: {
    padding: 0,
    overflow: 'hidden',
  },
});

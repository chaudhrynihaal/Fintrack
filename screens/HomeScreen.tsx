import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Card,
  CategoryBreakdownChart,
  CategoryBreakdownRow,
  EmptyState,
  FloatingActionButton,
  TransactionListItem,
} from '../components';
import { formatCurrency, isSameMonth, useCategories, useSettings, useTransactions } from '../services';
import { Category, TabScreenProps, Transaction, TransactionType } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

type Props = TabScreenProps<'Home'>;

const RECENT_COUNT = 5;

const FALLBACK_BREAKDOWN_CATEGORY: Category = {
  id: 'other',
  name: 'Other',
  icon: 'ellipsis-horizontal',
  color: '#7F8C8D',
  kind: 'any',
};

function computeBreakdown(
  transactions: Transaction[],
  type: TransactionType,
  categoryById: Map<string, Category>
): CategoryBreakdownRow[] {
  const byCategory = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== type) continue;
    byCategory.set(t.categoryId, (byCategory.get(t.categoryId) ?? 0) + t.amount);
  }
  const total = Array.from(byCategory.values()).reduce((sum, v) => sum + v, 0);
  return Array.from(byCategory.entries())
    .map(([categoryId, amount]) => ({
      category: categoryById.get(categoryId) ?? { ...FALLBACK_BREAKDOWN_CATEGORY, id: categoryId },
      amount,
      percentage: total > 0 ? amount / total : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export default function HomeScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { transactions, removeTransaction, refresh: refreshTransactions } = useTransactions();
  const { categories, refresh: refreshCategories } = useCategories();
  const { settings } = useSettings();
  const [savingsRevealed, setSavingsRevealed] = useState(false);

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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.month, { color: theme.text.secondary }]}>{monthLabel}</Text>
        <Text style={[styles.balance, { color: balance >= 0 ? theme.status.income : theme.status.expense }]}>
          {formatCurrency(balance, settings.currencyCode)}
        </Text>
        <Text style={[styles.balanceLabel, { color: theme.text.muted }]}>Balance this month</Text>

        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons name="arrow-down-circle" size={16} color={theme.status.income} />
              <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Income</Text>
            </View>
            <Text style={[styles.summaryAmount, { color: theme.status.income }]} numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrency(totalIncome, settings.currencyCode)}
            </Text>
          </Card>
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons name="arrow-up-circle" size={16} color={theme.status.expense} />
              <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Expenses</Text>
            </View>
            <Text style={[styles.summaryAmount, { color: theme.status.expense }]} numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrency(totalExpense, settings.currencyCode)}
            </Text>
          </Card>
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons name="trending-up" size={16} color={theme.status.saving} />
              <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Savings</Text>
            </View>
            <Text style={[styles.summaryAmount, { color: theme.status.saving }]} numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrency(totalSaving, settings.currencyCode)}
            </Text>
          </Card>
        </View>

        <BreakdownSection
          title="Spending by Category"
          rows={expenseBreakdown}
          currencyCode={settings.currencyCode}
          emptyMessage="Add an expense to see the breakdown."
        />
        <BreakdownSection
          title="Income by Category"
          rows={incomeBreakdown}
          currencyCode={settings.currencyCode}
          emptyMessage="Add income to see the breakdown."
        />
        <BreakdownSection
          title="Savings by Category"
          rows={savingBreakdown}
          currencyCode={settings.currencyCode}
          emptyMessage="Add a savings transaction to see the breakdown."
          revealable
          revealed={savingsRevealed}
          onToggleReveal={() => setSavingsRevealed((prev) => !prev)}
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
}

function BreakdownSection({
  title,
  rows,
  currencyCode,
  emptyMessage,
  revealable,
  revealed,
  onToggleReveal,
}: BreakdownSectionProps) {
  const { theme } = useTheme();
  const isHidden = revealable && !revealed;

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text.primary }]}>{title}</Text>
        {revealable && rows.length > 0 && (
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
            <EmptyState icon="eye-off-outline" title="Savings hidden" message="Tap to view your savings breakdown." />
          </Card>
        </Pressable>
      ) : (
        <Card style={styles.breakdownCard}>
          <CategoryBreakdownChart rows={rows} currencyCode={currencyCode} />
        </Card>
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
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl + 80,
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
  summaryCard: {
    flex: 1,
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

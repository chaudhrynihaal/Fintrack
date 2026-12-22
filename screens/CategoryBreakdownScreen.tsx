import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, CategoryBreakdownChart, EmptyState, TransactionListItem } from '../components';
import { computeBreakdown, formatCurrency, isSameMonth, useCategories, useSettings, useTransactions } from '../services';
import { StackScreenProps, Transaction, TransactionType } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

type Props = StackScreenProps<'CategoryBreakdown'>;

const TYPE_META: Record<TransactionType, { title: string; totalLabel: string; icon: keyof typeof Ionicons.glyphMap; emptyMessage: string }> = {
  income: {
    title: 'Income by Category',
    totalLabel: 'Total income this month',
    icon: 'arrow-down-circle-outline',
    emptyMessage: 'Add an income transaction to see it here.',
  },
  expense: {
    title: 'Expenses by Category',
    totalLabel: 'Total spent this month',
    icon: 'arrow-up-circle-outline',
    emptyMessage: 'Add an expense to see it here.',
  },
  saving: {
    title: 'Savings by Category',
    totalLabel: 'Total saved this month',
    icon: 'trending-up-outline',
    emptyMessage: 'Add a savings transaction to see it here.',
  },
};

export default function CategoryBreakdownScreen({ navigation, route }: Props) {
  const { type } = route.params;
  const meta = TYPE_META[type];
  const { theme } = useTheme();
  const { transactions, removeTransaction, refresh: refreshTransactions } = useTransactions();
  const { categories, refresh: refreshCategories } = useCategories();
  const { settings } = useSettings();

  useFocusEffect(
    useCallback(() => {
      refreshTransactions();
      refreshCategories();
    }, [refreshTransactions, refreshCategories])
  );

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const now = useMemo(() => new Date(), []);
  const monthLabel = useMemo(() => now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), [now]);

  const typeTransactions = useMemo(
    () =>
      transactions
        .filter((t) => t.type === type && isSameMonth(t.date, now))
        .sort((a: Transaction, b: Transaction) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [transactions, type, now]
  );

  const total = useMemo(() => typeTransactions.reduce((sum, t) => sum + t.amount, 0), [typeTransactions]);

  const breakdown = useMemo(
    () => computeBreakdown(typeTransactions, type, categoryById),
    [typeTransactions, type, categoryById]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color={theme.text.primary} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text.primary }]} numberOfLines={1}>
          {meta.title}
        </Text>
        <View style={{ width: 26 }} />
      </View>

      <FlatList
        data={typeTransactions}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <Text style={[styles.month, { color: theme.text.secondary }]}>{monthLabel}</Text>
            <Text style={[styles.total, { color: theme.status[type] }]}>
              {formatCurrency(total, settings.currencyCode)}
            </Text>
            <Text style={[styles.totalLabel, { color: theme.text.muted }]}>{meta.totalLabel}</Text>

            {breakdown.length > 0 && (
              <Card style={styles.breakdownCard}>
                <CategoryBreakdownChart rows={breakdown} currencyCode={settings.currencyCode} />
              </Card>
            )}

            <Text style={[styles.sectionTitle, { color: theme.text.primary }]}>Entries</Text>
          </>
        }
        renderItem={({ item }) => (
          <TransactionListItem
            transaction={item}
            category={categoryById.get(item.categoryId)}
            currencyCode={settings.currencyCode}
            onPress={() => navigation.navigate('AddTransaction', { transactionId: item.id })}
            onDelete={() => removeTransaction(item.id)}
          />
        )}
        ListEmptyComponent={<EmptyState icon={meta.icon} title="Nothing yet" message={meta.emptyMessage} />}
        contentContainerStyle={[styles.content, typeTransactions.length === 0 && styles.emptyContent]}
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
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  emptyContent: {
    flexGrow: 1,
  },
  month: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  total: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.heavy,
    marginTop: spacing.xs,
  },
  totalLabel: {
    fontSize: fontSize.sm,
    marginBottom: spacing.lg,
  },
  breakdownCard: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.sm,
  },
});

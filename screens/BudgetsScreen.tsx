import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BudgetCard, Card } from '../components';
import { calculateBudgetProgress, formatCurrency, useBudgets, useCategories, useSettings, useTransactions } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
import { TabScreenProps } from '../types';

type Props = TabScreenProps<'Budgets'>;

export default function BudgetsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { transactions, refresh: refreshTransactions } = useTransactions();
  const { categories, refresh: refreshCategories } = useCategories();
  const { getBudgetForCategory, refresh: refreshBudgets } = useBudgets();
  const { settings } = useSettings();

  useFocusEffect(
    useCallback(() => {
      refreshTransactions();
      refreshCategories();
      refreshBudgets();
    }, [refreshTransactions, refreshCategories, refreshBudgets])
  );

  const budgetableCategories = useMemo(
    () => categories.filter((c) => c.kind === 'expense' || c.kind === 'any'),
    [categories]
  );

  const rows = useMemo(
    () =>
      budgetableCategories.map((category) => {
        const budget = getBudgetForCategory(category.id);
        const progress = calculateBudgetProgress(
          budget ?? { id: '', categoryId: category.id, monthlyLimit: 0 },
          transactions
        );
        return { category, limit: progress.limit, spent: progress.spent };
      }),
    [budgetableCategories, getBudgetForCategory, transactions]
  );

  const totals = useMemo(() => {
    const withBudget = rows.filter((r) => r.limit > 0);
    return {
      totalLimit: withBudget.reduce((sum, r) => sum + r.limit, 0),
      totalSpent: withBudget.reduce((sum, r) => sum + r.spent, 0),
    };
  }, [rows]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Budgets</Text>
        <Pressable
          onPress={() => navigation.navigate('CategoryForm')}
          hitSlop={12}
          style={[styles.addButton, { backgroundColor: theme.accent }]}
        >
          <Ionicons name="add" size={20} color={theme.text.inverse} />
        </Pressable>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item.category.id}
        ListHeaderComponent={
          totals.totalLimit > 0 ? (
            <Card style={styles.overviewCard}>
              <Text style={[styles.overviewLabel, { color: theme.text.secondary }]}>Total Budgeted This Month</Text>
              <Text style={[styles.overviewAmount, { color: theme.text.primary }]}>
                {formatCurrency(totals.totalSpent, settings.currencyCode)} /{' '}
                {formatCurrency(totals.totalLimit, settings.currencyCode)}
              </Text>
            </Card>
          ) : null
        }
        renderItem={({ item }) => (
          <BudgetCard
            category={item.category}
            limit={item.limit}
            spent={item.spent}
            currencyCode={settings.currencyCode}
            onPress={() => navigation.navigate('SetBudget', { categoryId: item.category.id })}
          />
        )}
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
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overviewCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  overviewLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  overviewAmount: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
});

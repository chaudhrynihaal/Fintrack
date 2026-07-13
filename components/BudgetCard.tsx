import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatCurrency } from '../services';
import { Category } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

import BudgetProgressBar from './BudgetProgressBar';
import Card from './Card';
import CategoryIcon from './CategoryIcon';

interface BudgetCardProps {
  category: Category;
  limit: number;
  spent: number;
  currencyCode: string;
  onPress: () => void;
}

export default function BudgetCard({ category, limit, spent, currencyCode, onPress }: BudgetCardProps) {
  const { theme } = useTheme();
  const hasBudget = limit > 0;
  const percentage = hasBudget ? spent / limit : 0;
  const isOverBudget = hasBudget && spent > limit;

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.categoryInfo}>
            <CategoryIcon category={category} size={36} />
            <Text style={[styles.name, { color: theme.text.primary }]}>{category.name}</Text>
          </View>
          {hasBudget ? (
            <Text style={[styles.amounts, { color: isOverBudget ? theme.status.expense : theme.text.secondary }]}>
              {formatCurrency(spent, currencyCode)} / {formatCurrency(limit, currencyCode)}
            </Text>
          ) : (
            <Text style={[styles.setLimit, { color: theme.accent }]}>Set Limit</Text>
          )}
        </View>
        {hasBudget && (
          <>
            <BudgetProgressBar percentage={percentage} />
            {isOverBudget && (
              <Text style={[styles.overBudget, { color: theme.status.expense }]}>
                {formatCurrency(spent - limit, currencyCode)} over budget
              </Text>
            )}
          </>
        )}
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  amounts: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  setLimit: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  overBudget: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
});

import { StyleSheet, Text, View } from 'react-native';

import { formatCurrency } from '../services';
import { Category } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

import CategoryIcon from './CategoryIcon';

export interface CategoryBreakdownRow {
  category: Category;
  amount: number;
  percentage: number;
}

interface CategoryBreakdownChartProps {
  rows: CategoryBreakdownRow[];
  currencyCode: string;
}

export default function CategoryBreakdownChart({ rows, currencyCode }: CategoryBreakdownChartProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      {rows.map((row) => (
        <View key={row.category.id} style={styles.row}>
          <CategoryIcon category={row.category} size={32} />
          <View style={styles.barColumn}>
            <View style={styles.labelRow}>
              <Text style={[styles.categoryName, { color: theme.text.primary }]} numberOfLines={1}>
                {row.category.name}
              </Text>
              <Text style={[styles.amount, { color: theme.text.secondary }]}>
                {formatCurrency(row.amount, currencyCode)}
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.background.secondary }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.max(row.percentage, 0.03) * 100}%`, backgroundColor: row.category.color },
                ]}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    flexShrink: 1,
  },
  amount: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  track: {
    height: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});

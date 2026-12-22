import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DateField, PrimaryButton } from '../components';
import { useCategories } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { StackScreenProps } from '../types';

import { EMPTY_FILTERS, useTransactionFilters } from './TransactionFilterContext';

type Props = StackScreenProps<'FilterTransactions'>;

export default function FilterTransactionsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { categories } = useCategories();
  const { filters, setFilters } = useTransactionFilters();

  const toggleCategory = (id: string) => {
    const next = filters.categoryIds.includes(id)
      ? filters.categoryIds.filter((c) => c !== id)
      : [...filters.categoryIds, id];
    setFilters({ ...filters, categoryIds: next });
  };

  const hasActiveFilters = filters.categoryIds.length > 0 || filters.startDate || filters.endDate;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Filter Transactions</Text>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={theme.text.secondary} />
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={[styles.sectionLabel, { color: theme.text.secondary }]}>Category</Text>
        <View style={styles.categoryGrid}>
          {categories.map((category) => {
            const isSelected = filters.categoryIds.includes(category.id);
            return (
              <Pressable
                key={category.id}
                onPress={() => toggleCategory(category.id)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? category.color : theme.background.secondary,
                    borderColor: isSelected ? category.color : theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipLabel, { color: isSelected ? theme.text.inverse : theme.text.primary }]}>
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionLabel, { color: theme.text.secondary, marginTop: spacing.xl }]}>Date Range</Text>
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <DateField
              label="From"
              value={filters.startDate ?? new Date()}
              onChange={(date) => setFilters({ ...filters, startDate: date })}
            />
          </View>
          <View style={styles.dateField}>
            <DateField
              label="To"
              value={filters.endDate ?? new Date()}
              onChange={(date) => setFilters({ ...filters, endDate: date })}
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.divider }]}>
        {hasActiveFilters && (
          <PrimaryButton
            label="Clear Filters"
            variant="secondary"
            onPress={() => setFilters(EMPTY_FILTERS)}
            style={styles.footerButton}
          />
        )}
        <PrimaryButton label="Done" onPress={() => navigation.goBack()} style={styles.footerButton} />
      </View>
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
    paddingVertical: spacing.lg,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  dateField: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerButton: {
    flex: 1,
  },
});

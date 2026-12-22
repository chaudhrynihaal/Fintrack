import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, CategoryPicker, PrimaryButton } from '../components';
import { formatCurrency, toDateKey, useBankNotifications, useCategories, useSettings, useTransactions } from '../services';
import { TransactionType } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
import { StackScreenProps } from '../types';

type Props = StackScreenProps<'ConfirmBankTransaction'>;

function parseAmount(raw: string): number {
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  const value = parseFloat(cleaned);
  return Number.isNaN(value) ? 0 : Math.abs(value);
}

function parseDateKey(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return toDateKey(new Date());
  return toDateKey(parsed);
}

export default function ConfirmBankTransactionScreen({ navigation, route }: Props) {
  const { notificationId, payload } = route.params;
  const { amount, type: direction, description, date, time, bank } = payload;
  const { theme } = useTheme();
  const { categories } = useCategories();
  const { settings } = useSettings();
  const { addTransaction } = useTransactions();
  const { markConfirmed, markDiscarded } = useBankNotifications();
  const [saving, setSaving] = useState(false);

  const transactionType: TransactionType = direction === 'credit' ? 'income' : 'expense';
  const amountValue = parseAmount(amount);
  const dateKey = parseDateKey(date);

  const relevantCategories = useMemo(
    () => categories.filter((c) => c.kind === transactionType || c.kind === 'any'),
    [categories, transactionType]
  );

  const defaultCategoryId = useMemo(() => {
    const other = relevantCategories.find((c) => c.name.toLowerCase() === 'other');
    return (other ?? relevantCategories[0])?.id;
  }, [relevantCategories]);

  const [categoryId, setCategoryId] = useState<string | undefined>(defaultCategoryId);
  const selectedCategoryId = categoryId ?? defaultCategoryId;

  const handleConfirm = async () => {
    if (!selectedCategoryId) return;
    setSaving(true);
    try {
      await addTransaction({
        type: transactionType,
        amount: amountValue,
        categoryId: selectedCategoryId,
        date: dateKey,
        note: description || undefined,
        bank: bank || undefined,
      });
      await markConfirmed(notificationId);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = async () => {
    await markDiscarded(notificationId);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={theme.text.secondary} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text.primary }]}>Bank Transaction</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {bank && (
          <View style={styles.bankBadgeRow}>
            <View style={[styles.bankBadge, { backgroundColor: theme.background.secondary, borderColor: theme.border }]}>
              <Ionicons name="business-outline" size={14} color={theme.text.secondary} />
              <Text style={[styles.bankBadgeText, { color: theme.text.secondary }]}>{bank}</Text>
            </View>
          </View>
        )}

        <Text
          style={[styles.amount, { color: transactionType === 'income' ? theme.status.income : theme.status.expense }]}
        >
          {transactionType === 'income' ? '+' : '-'}
          {formatCurrency(amountValue, settings.currencyCode)}
        </Text>

        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: theme.text.secondary }]}>Description</Text>
            <Text style={[styles.detailValue, { color: theme.text.primary }]} numberOfLines={2}>
              {description || '—'}
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.divider }]} />
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: theme.text.secondary }]}>Date</Text>
            <Text style={[styles.detailValue, { color: theme.text.primary }]}>
              {date || '—'}
              {time ? ` · ${time}` : ''}
            </Text>
          </View>
        </Card>

        <Text style={[styles.label, { color: theme.text.secondary }]}>Category</Text>
        <CategoryPicker categories={relevantCategories} selectedId={selectedCategoryId} onSelect={setCategoryId} />
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.divider }]}>
        <PrimaryButton label="Discard" variant="secondary" onPress={handleDiscard} style={styles.footerButton} />
        <PrimaryButton
          label="Add Transaction"
          onPress={handleConfirm}
          disabled={!selectedCategoryId}
          loading={saving}
          style={styles.footerButton}
        />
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
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  bankBadgeRow: {
    alignItems: 'center',
  },
  bankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    borderWidth: 1,
  },
  bankBadgeText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  amount: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.heavy,
    textAlign: 'center',
  },
  detailsCard: {
    gap: spacing.sm,
  },
  detailRow: {
    gap: 2,
  },
  detailLabel: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: -spacing.sm,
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

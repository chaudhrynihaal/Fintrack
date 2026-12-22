import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmountInput, CategoryPicker, DateField, PrimaryButton, SegmentedControl } from '../components';
import { toDateKey, useAnimatedKeyboardHeight, useCategories, useSettings, useTransactions } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { RootStackParamList, TransactionType } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddTransaction'>;

export default function AddTransactionScreen({ navigation, route }: Props) {
  const { theme, colorScheme } = useTheme();
  const { transactions, addTransaction, updateTransaction, removeTransaction } = useTransactions();
  const { categories, refresh: refreshCategories } = useCategories();
  const { settings } = useSettings();
  const scrollRef = useRef<ScrollView>(null);
  const keyboardHeightAnim = useAnimatedKeyboardHeight();

  useFocusEffect(
    useCallback(() => {
      refreshCategories();
    }, [refreshCategories])
  );

  const transactionId = route.params?.transactionId;
  const existing = useMemo(
    () => transactions.find((t) => t.id === transactionId),
    [transactions, transactionId]
  );
  const isEditing = Boolean(existing);

  const [type, setType] = useState<TransactionType>(existing?.type ?? 'expense');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [categoryId, setCategoryId] = useState<string | undefined>(existing?.categoryId);
  const [date, setDate] = useState(existing ? new Date(existing.date) : new Date());
  const [note, setNote] = useState(existing?.note ?? '');
  const [deductFromBalance, setDeductFromBalance] = useState(existing?.deductFromBalance ?? true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setType(existing.type);
    setAmount(String(existing.amount));
    setCategoryId(existing.categoryId);
    setDate(new Date(existing.date));
    setNote(existing.note ?? '');
    setDeductFromBalance(existing.deductFromBalance ?? true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing?.id]);

  const relevantCategories = useMemo(
    () => categories.filter((c) => c.kind === type || c.kind === 'any'),
    [categories, type]
  );

  const selectedCategoryId = categoryId && relevantCategories.some((c) => c.id === categoryId) ? categoryId : undefined;

  const amountValue = parseFloat(amount);
  const isValid = !Number.isNaN(amountValue) && amountValue > 0 && Boolean(selectedCategoryId);

  const handleSave = async () => {
    if (!isValid || !selectedCategoryId) return;
    setSaving(true);
    try {
      const payload = {
        type,
        amount: amountValue,
        categoryId: selectedCategoryId,
        date: toDateKey(date),
        note: note.trim() || undefined,
        deductFromBalance: type === 'saving' ? deductFromBalance : undefined,
      };
      if (isEditing && transactionId) {
        await updateTransaction(transactionId, payload);
      } else {
        await addTransaction(payload);
      }
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!transactionId) return;
    Alert.alert('Delete Transaction', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeTransaction(transactionId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <Animated.View style={[styles.flex, { paddingBottom: keyboardHeightAnim }]}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="close" size={24} color={theme.text.secondary} />
          </Pressable>
          <Text style={[styles.title, { color: theme.text.primary }]}>
            {isEditing ? 'Edit Transaction' : 'Add Transaction'}
          </Text>
          {isEditing ? (
            <Pressable onPress={handleDelete} hitSlop={12}>
              <Ionicons name="trash-outline" size={22} color={theme.status.expense} />
            </Pressable>
          ) : (
            <View style={{ width: 22 }} />
          )}
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <SegmentedControl
            segments={[
              { value: 'expense', label: 'Expense', activeColor: theme.status.expense },
              { value: 'income', label: 'Income', activeColor: theme.status.income },
              { value: 'saving', label: 'Savings', activeColor: theme.status.saving },
            ]}
            value={type}
            onChange={(next) => {
              setType(next);
              setCategoryId(undefined);
            }}
          />

          <AmountInput value={amount} onChangeText={setAmount} currencyCode={settings.currencyCode} autoFocus={!isEditing} />

          {type === 'saving' && (
            <View style={styles.deductWrapper}>
              <Text style={[styles.label, { color: theme.text.secondary }]}>This Saving</Text>
              <SegmentedControl
                segments={[
                  { value: 'deduct', label: 'From Income' },
                  { value: 'separate', label: 'Separate' },
                ]}
                value={deductFromBalance ? 'deduct' : 'separate'}
                onChange={(next) => setDeductFromBalance(next === 'deduct')}
              />
              <Text style={[styles.hint, { color: theme.text.muted }]}>
                {deductFromBalance
                  ? 'Subtracted from your balance, like money moved out of spending cash.'
                  : "Tracked on its own — won't affect your balance."}
              </Text>
            </View>
          )}

          <Text style={[styles.label, { color: theme.text.secondary }]}>Category</Text>
          <CategoryPicker
            categories={relevantCategories}
            selectedId={selectedCategoryId}
            onSelect={setCategoryId}
            onAddNew={() => navigation.navigate('CategoryForm', { initialKind: type })}
          />

          <View style={styles.dateWrapper}>
            <DateField label="Date" value={date} onChange={setDate} />
          </View>

          <Text style={[styles.label, { color: theme.text.secondary }]}>Note (optional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
            placeholder="Add a note"
            placeholderTextColor={theme.text.muted}
            keyboardAppearance={colorScheme}
            style={[
              styles.noteInput,
              { color: theme.text.primary, backgroundColor: theme.background.secondary, borderColor: theme.border },
            ]}
            multiline
          />
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: theme.divider }]}>
          <PrimaryButton
            label={isEditing ? 'Save Changes' : 'Add Transaction'}
            onPress={handleSave}
            disabled={!isValid}
            loading={saving}
          />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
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
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: -spacing.sm,
  },
  deductWrapper: {
    gap: spacing.sm,
  },
  hint: {
    fontSize: fontSize.xs,
    marginTop: -spacing.xs,
  },
  dateWrapper: {
    alignSelf: 'flex-start',
    minWidth: 180,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

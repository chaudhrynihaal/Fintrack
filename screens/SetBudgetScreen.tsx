import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryIcon, PrimaryButton } from '../components';
import { getCurrencySymbol } from '../constants';
import { useAnimatedKeyboardHeight, useBudgets, useCategories, useSettings } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { StackScreenProps } from '../types';

type Props = StackScreenProps<'SetBudget'>;

export default function SetBudgetScreen({ navigation, route }: Props) {
  const { categoryId } = route.params;
  const { theme, colorScheme } = useTheme();
  const { categories } = useCategories();
  const { settings } = useSettings();
  const { getBudgetForCategory, setBudgetForCategory, removeBudget } = useBudgets();
  const keyboardHeightAnim = useAnimatedKeyboardHeight();

  const category = useMemo(() => categories.find((c) => c.id === categoryId), [categories, categoryId]);
  const existingBudget = getBudgetForCategory(categoryId);
  const [limit, setLimit] = useState(existingBudget ? String(existingBudget.monthlyLimit) : '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existingBudget) setLimit(String(existingBudget.monthlyLimit));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingBudget?.id]);

  const limitValue = parseFloat(limit);
  const isValid = !Number.isNaN(limitValue) && limitValue > 0;

  const handleSubmit = async () => {
    if (!isValid) return;
    setSaving(true);
    try {
      await setBudgetForCategory(categoryId, limitValue);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!existingBudget) return;
    await removeBudget(existingBudget.id);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          {category && <CategoryIcon category={category} size={32} />}
          <Text style={[styles.title, { color: theme.text.primary }]}>{category?.name ?? 'Budget'}</Text>
        </View>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={theme.text.secondary} />
        </Pressable>
      </View>

      <Animated.View style={[styles.flex, { paddingBottom: keyboardHeightAnim }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.label, { color: theme.text.secondary }]}>Monthly Limit</Text>
          <View style={[styles.inputRow, { backgroundColor: theme.background.secondary, borderColor: theme.border }]}>
            <Text style={[styles.currencySymbol, { color: theme.text.primary }]}>
              {getCurrencySymbol(settings.currencyCode)}
            </Text>
            <TextInput
              value={limit}
              onChangeText={setLimit}
              placeholder="0"
              placeholderTextColor={theme.text.muted}
              keyboardType="decimal-pad"
              keyboardAppearance={colorScheme}
              style={[styles.input, { color: theme.text.primary }]}
              autoFocus
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {existingBudget && (
            <PrimaryButton label="Remove Budget" variant="secondary" onPress={handleRemove} style={styles.footerButton} />
          )}
          <PrimaryButton label="Save" onPress={handleSubmit} disabled={!isValid} loading={saving} style={styles.footerButton} />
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  currencySymbol: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
  },
  input: {
    flex: 1,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    paddingVertical: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  footerButton: {
    flex: 1,
  },
});

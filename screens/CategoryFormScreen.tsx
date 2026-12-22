import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton, SegmentedControl } from '../components';
import { CATEGORY_COLOR_OPTIONS, CATEGORY_ICON_OPTIONS, CATEGORY_KIND_OPTIONS } from '../constants';
import { useAnimatedKeyboardHeight, useCategories } from '../services';
import { Category, CategoryKind, StackScreenProps } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

type Props = StackScreenProps<'CategoryForm'>;

export default function CategoryFormScreen({ navigation, route }: Props) {
  const categoryId = route.params?.categoryId;
  const initialKind = route.params?.initialKind;
  const { theme, colorScheme } = useTheme();
  const { categories, addCategory, updateCategory, removeCategory } = useCategories();
  const keyboardHeightAnim = useAnimatedKeyboardHeight();

  const category = useMemo(() => categories.find((c) => c.id === categoryId) ?? null, [categories, categoryId]);
  const isEditing = Boolean(categoryId);

  const [name, setName] = useState(category?.name ?? '');
  const [kind, setKind] = useState<CategoryKind>(category?.kind ?? initialKind ?? 'expense');
  const [icon, setIcon] = useState<Category['icon']>(category?.icon ?? CATEGORY_ICON_OPTIONS[0]);
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLOR_OPTIONS[0]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!category) return;
    setName(category.name);
    setKind(category.kind);
    setIcon(category.icon);
    setColor(category.color);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category?.id]);

  const isValid = name.trim().length > 0;

  const handleSubmit = async () => {
    if (!isValid) return;
    setSaving(true);
    try {
      const input = { name: name.trim(), kind, icon, color };
      if (isEditing && categoryId) {
        await updateCategory(categoryId, input);
      } else {
        await addCategory(input);
      }
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!categoryId) return;
    Alert.alert('Delete Category', `Delete "${category?.name}"? Existing transactions keep this category name.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeCategory(categoryId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>{isEditing ? 'Edit Category' : 'Add Category'}</Text>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={theme.text.secondary} />
        </Pressable>
      </View>

      <Animated.View style={[styles.flex, { paddingBottom: keyboardHeightAnim }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.label, { color: theme.text.secondary }]}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Groceries"
            placeholderTextColor={theme.text.muted}
            keyboardAppearance={colorScheme}
            style={[
              styles.input,
              { color: theme.text.primary, backgroundColor: theme.background.secondary, borderColor: theme.border },
            ]}
          />

          <Text style={[styles.label, { color: theme.text.secondary, marginTop: spacing.lg }]}>Applies To</Text>
          <SegmentedControl segments={CATEGORY_KIND_OPTIONS} value={kind} onChange={setKind} />

          <Text style={[styles.label, { color: theme.text.secondary, marginTop: spacing.lg }]}>Color</Text>
          <View style={styles.swatchRow}>
            {CATEGORY_COLOR_OPTIONS.map((option) => (
              <Pressable
                key={option}
                onPress={() => setColor(option)}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: option },
                  color === option && { borderColor: theme.text.primary, borderWidth: 3 },
                ]}
              />
            ))}
          </View>

          <Text style={[styles.label, { color: theme.text.secondary, marginTop: spacing.lg }]}>Icon</Text>
          <View style={[styles.iconGrid, { borderColor: theme.border }]}>
            <ScrollView nestedScrollEnabled showsVerticalScrollIndicator contentContainerStyle={styles.iconGridContent}>
              <View style={styles.swatchRow}>
                {CATEGORY_ICON_OPTIONS.map((option) => (
                  <Pressable
                    key={option}
                    onPress={() => setIcon(option)}
                    style={[styles.iconSwatch, { backgroundColor: icon === option ? color : theme.background.secondary }]}
                  >
                    <Ionicons name={option} size={20} color={icon === option ? theme.text.inverse : theme.text.secondary} />
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {isEditing && !category?.isDefault && (
            <PrimaryButton label="Delete" variant="danger" onPress={handleDelete} style={styles.footerButton} />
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
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
  },
  iconGrid: {
    maxHeight: 260,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  iconGridContent: {
    paddingBottom: spacing.xs,
  },
  iconSwatch: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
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

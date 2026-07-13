import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Category } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

interface CategoryPickerProps {
  categories: Category[];
  selectedId: string | undefined;
  onSelect: (categoryId: string) => void;
  onAddNew?: () => void;
}

export default function CategoryPicker({ categories, selectedId, onSelect, onAddNew }: CategoryPickerProps) {
  const { theme } = useTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {categories.map((category) => {
        const isSelected = category.id === selectedId;
        return (
          <Pressable
            key={category.id}
            onPress={() => onSelect(category.id)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? category.color : theme.background.secondary,
                borderColor: isSelected ? category.color : theme.border,
              },
            ]}
          >
            <Ionicons name={category.icon} size={16} color={isSelected ? theme.text.inverse : category.color} />
            <Text style={[styles.label, { color: isSelected ? theme.text.inverse : theme.text.primary }]}>
              {category.name}
            </Text>
          </Pressable>
        );
      })}
      {onAddNew && (
        <Pressable
          onPress={onAddNew}
          style={[styles.chip, styles.addChip, { borderColor: theme.accent }]}
        >
          <Ionicons name="add" size={16} color={theme.accent} />
          <Text style={[styles.label, { color: theme.accent }]}>Add New</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  addChip: {
    backgroundColor: 'transparent',
    borderStyle: 'dashed',
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
});

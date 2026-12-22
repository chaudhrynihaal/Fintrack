import { Ionicons } from '@expo/vector-icons';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryIcon } from '../components';
import { useCategories } from '../services';
import { StackScreenProps } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

type Props = StackScreenProps<'ManageCategories'>;

export default function ManageCategoriesScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { categories } = useCategories();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color={theme.text.primary} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text.primary }]}>Categories</Text>
        <Pressable onPress={() => navigation.navigate('CategoryForm')} hitSlop={12}>
          <Ionicons name="add" size={26} color={theme.accent} />
        </Pressable>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('CategoryForm', { categoryId: item.id })}
            style={[styles.row, { backgroundColor: theme.background.card, borderBottomColor: theme.divider }]}
          >
            <CategoryIcon category={item} size={36} />
            <Text style={[styles.name, { color: theme.text.primary }]}>{item.name}</Text>
            <Text style={[styles.kind, { color: theme.text.muted }]}>{item.kind}</Text>
            <Ionicons name="chevron-forward" size={18} color={theme.text.muted} />
          </Pressable>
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
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  kind: {
    fontSize: fontSize.sm,
    textTransform: 'capitalize',
  },
});

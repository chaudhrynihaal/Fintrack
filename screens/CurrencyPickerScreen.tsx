import { Ionicons } from '@expo/vector-icons';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CURRENCIES } from '../constants';
import { useSettings } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
import { StackScreenProps } from '../types';

type Props = StackScreenProps<'CurrencyPicker'>;

export default function CurrencyPickerScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { settings, setCurrencyCode } = useSettings();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Currency</Text>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={theme.text.secondary} />
        </Pressable>
      </View>

      <FlatList
        data={CURRENCIES}
        keyExtractor={(item) => item.code}
        renderItem={({ item }) => {
          const isSelected = item.code === settings.currencyCode;
          return (
            <Pressable
              onPress={async () => {
                await setCurrencyCode(item.code);
                navigation.goBack();
              }}
              style={[styles.row, { borderBottomColor: theme.divider }]}
            >
              <View style={styles.rowText}>
                <Text style={[styles.code, { color: theme.text.primary }]}>
                  {item.code} ({item.symbol})
                </Text>
                <Text style={[styles.label, { color: theme.text.muted }]}>{item.label}</Text>
              </View>
              {isSelected && <Ionicons name="checkmark-circle" size={22} color={theme.accent} />}
            </Pressable>
          );
        }}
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
    paddingVertical: spacing.lg,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: {
    gap: 2,
  },
  code: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  label: {
    fontSize: fontSize.sm,
  },
});

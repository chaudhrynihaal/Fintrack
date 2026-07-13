import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { getCurrencySymbol } from '../constants';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

interface AmountInputProps {
  value: string;
  onChangeText: (value: string) => void;
  currencyCode: string;
  autoFocus?: boolean;
}

export default function AmountInput({ value, onChangeText, currencyCode, autoFocus }: AmountInputProps) {
  const { theme, colorScheme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View>
      <View style={styles.doneRow}>
        {isFocused && (
          <Pressable onPress={() => Keyboard.dismiss()} hitSlop={12}>
            <Text style={[styles.doneLabel, { color: theme.accent }]}>Done</Text>
          </Pressable>
        )}
      </View>
      <View style={styles.row}>
        <Text style={[styles.currencySymbol, { color: theme.text.primary }]}>{getCurrencySymbol(currencyCode)}</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="0"
          placeholderTextColor={theme.text.muted}
          keyboardType="decimal-pad"
          keyboardAppearance={colorScheme}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[styles.input, { color: theme.text.primary }]}
          autoFocus={autoFocus}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  doneRow: {
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    minHeight: fontSize.md + 4,
  },
  doneLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  currencySymbol: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.semibold,
  },
  input: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.bold,
    minWidth: 80,
    textAlign: 'center',
  },
});

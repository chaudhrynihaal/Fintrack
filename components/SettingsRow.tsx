import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

interface SettingsRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  destructive?: boolean;
  onPress: () => void;
}

export default function SettingsRow({ icon, label, value, destructive, onPress }: SettingsRowProps) {
  const { theme } = useTheme();
  const labelColor = destructive ? theme.status.expense : theme.text.primary;

  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, { backgroundColor: theme.background.card, borderBottomColor: theme.divider }]}
    >
      <Ionicons name={icon} size={20} color={labelColor} />
      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      {value ? <Text style={[styles.value, { color: theme.text.muted }]}>{value}</Text> : null}
      {!destructive && <Ionicons name="chevron-forward" size={18} color={theme.text.muted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  value: {
    fontSize: fontSize.sm,
  },
});

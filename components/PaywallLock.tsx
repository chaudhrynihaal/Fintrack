import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

interface PaywallLockProps {
  title: string;
  message: string;
  onUnlock: () => void;
}

export default function PaywallLock({ title, message, onUnlock }: PaywallLockProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { backgroundColor: `${theme.accent}22` }]}>
        <Ionicons name="lock-closed" size={28} color={theme.accent} />
      </View>
      <Text style={[styles.title, { color: theme.text.primary }]}>{title}</Text>
      <Text style={[styles.message, { color: theme.text.secondary }]}>{message}</Text>
      <Pressable onPress={onUnlock} style={[styles.button, { backgroundColor: theme.accent }]}>
        <Ionicons name="sparkles" size={16} color={theme.text.inverse} />
        <Text style={[styles.buttonLabel, { color: theme.text.inverse }]}>Unlock with Premium</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
  },
  message: {
    fontSize: fontSize.md,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  buttonLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
});

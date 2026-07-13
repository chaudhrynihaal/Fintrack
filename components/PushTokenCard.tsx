import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePushToken } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

import Card from './Card';

export default function PushTokenCard() {
  const { theme } = useTheme();
  const { token, status, error, refresh } = usePushToken();

  const handleCopy = async () => {
    if (!token) return;
    await Clipboard.setStringAsync(token);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Expo Push Token</Text>
        <Pressable onPress={refresh} hitSlop={12}>
          <Ionicons name="refresh" size={18} color={theme.text.secondary} />
        </Pressable>
      </View>
      <Text style={[styles.subtitle, { color: theme.text.muted }]}>
        Dev-only. Paste this into your Google Apps Script config to send bank transaction alerts.
      </Text>

      {status === 'requesting' || status === 'idle' ? (
        <View style={styles.centerRow}>
          <ActivityIndicator color={theme.accent} />
        </View>
      ) : token ? (
        <>
          <View style={[styles.tokenBox, { backgroundColor: theme.background.secondary, borderColor: theme.border }]}>
            <Text style={[styles.tokenText, { color: theme.text.primary }]} selectable>
              {token}
            </Text>
          </View>
          <Pressable onPress={handleCopy} style={[styles.copyButton, { backgroundColor: theme.accent }]}>
            <Ionicons name="copy-outline" size={16} color={theme.text.inverse} />
            <Text style={[styles.copyLabel, { color: theme.text.inverse }]}>Copy Token</Text>
          </Pressable>
        </>
      ) : (
        <Text style={[styles.errorText, { color: theme.status.expense }]}>
          {error ?? 'Push token unavailable.'}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  subtitle: {
    fontSize: fontSize.xs,
  },
  centerRow: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  tokenBox: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  tokenText: {
    fontSize: fontSize.xs,
    fontFamily: 'Courier',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  copyLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  errorText: {
    fontSize: fontSize.sm,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../components';
import { useSubscription } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { StackScreenProps } from '../types';

type Props = StackScreenProps<'Paywall'>;

const PERKS: { icon: keyof typeof Ionicons.glyphMap; title: string; description: string }[] = [
  {
    icon: 'people',
    title: 'Ledger',
    description: 'Track who owes you and who you owe, with contacts and WhatsApp reminders.',
  },
  {
    icon: 'cloud-upload',
    title: 'Export & Backup',
    description: 'Export to CSV and back up or restore your full data whenever you want.',
  },
  {
    icon: 'time',
    title: 'Full History',
    description: "See every past month's transactions and trends, not just the current one.",
  },
];

export default function PaywallScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { setSubscribed } = useSubscription();
  const [subscribing, setSubscribing] = useState(false);

  // TODO: replace with a real RevenueCat purchase flow. For now this just flips the local
  // entitlement flag so the gated screens/features can be built and tested end-to-end.
  const handleSubscribe = async () => {
    setSubscribing(true);
    try {
      await setSubscribed(true);
      navigation.goBack();
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>FinTrack Premium</Text>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={theme.text.secondary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.heroIcon, { backgroundColor: `${theme.accent}22` }]}>
          <Ionicons name="sparkles" size={32} color={theme.accent} />
        </View>
        <Text style={[styles.heroTitle, { color: theme.text.primary }]}>Unlock everything FinTrack can do</Text>

        <View style={styles.perkList}>
          {PERKS.map((perk) => (
            <View key={perk.title} style={styles.perkRow}>
              <View style={[styles.perkIcon, { backgroundColor: theme.background.card }]}>
                <Ionicons name={perk.icon} size={20} color={theme.accent} />
              </View>
              <View style={styles.perkText}>
                <Text style={[styles.perkTitle, { color: theme.text.primary }]}>{perk.title}</Text>
                <Text style={[styles.perkDescription, { color: theme.text.secondary }]}>{perk.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.divider }]}>
        <PrimaryButton label="Subscribe to Premium" onPress={handleSubscribe} loading={subscribing} />
        <Text style={[styles.footerNote, { color: theme.text.muted }]}>
          Cancel anytime. Everything you've already added stays on your device either way.
        </Text>
      </View>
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
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  heroTitle: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  perkList: {
    width: '100%',
    gap: spacing.lg,
  },
  perkRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  perkIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkText: {
    flex: 1,
    gap: 2,
  },
  perkTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  perkDescription: {
    fontSize: fontSize.sm,
    lineHeight: 19,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  footerNote: {
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
});

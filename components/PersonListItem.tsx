import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatCurrency } from '../services';
import { PersonBalance } from '../types';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

interface PersonListItemProps {
  name: string;
  phone?: string;
  photoUri?: string;
  balance: PersonBalance;
  currencyCode: string;
  onPress: () => void;
}

export default function PersonListItem({ name, phone, photoUri, balance, currencyCode, onPress }: PersonListItemProps) {
  const { theme } = useTheme();

  const isSettled = balance.net === 0;
  const isOwedToMe = balance.net > 0;
  const amountColor = isSettled ? theme.text.muted : isOwedToMe ? theme.status.income : theme.status.expense;
  const statusLabel = isSettled ? 'Settled up' : isOwedToMe ? 'Receivable' : 'Payable';

  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, { backgroundColor: theme.background.card, borderBottomColor: theme.divider }]}
    >
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.avatarImage} />
      ) : (
        <View style={[styles.avatar, { backgroundColor: `${theme.accent}22` }]}>
          <Text style={[styles.avatarText, { color: theme.accent }]}>{name.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <View style={styles.details}>
        <Text style={[styles.name, { color: theme.text.primary }]} numberOfLines={1}>
          {name}
        </Text>
        <Text style={[styles.status, { color: theme.text.muted }]} numberOfLines={1}>
          {phone ? `${statusLabel} · ${phone}` : statusLabel}
        </Text>
      </View>
      {!isSettled && (
        <Text style={[styles.amount, { color: amountColor }]}>
          {formatCurrency(Math.abs(balance.net), currencyCode)}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
  },
  avatarText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  status: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  amount: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
});

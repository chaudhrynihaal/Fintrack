import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { Alert, FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, EmptyState, LedgerEntryListItem } from '../components';
import { formatCurrency, sendWhatsAppReminder } from '../services';
import { useLedger, useSettings } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { StackScreenProps } from '../types';

type Props = StackScreenProps<'PersonDetail'>;

export default function PersonDetailScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const { personId } = route.params;
  const { people, loading, refresh, removePerson, setSettled, removeEntry, getEntriesForPerson, getBalanceForPerson } =
    useLedger();
  const { settings } = useSettings();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const person = useMemo(() => people.find((p) => p.id === personId), [people, personId]);
  const entries = getEntriesForPerson(personId);
  const balance = getBalanceForPerson(personId);

  const isSettled = balance.net === 0;
  const isOwedToMe = balance.net > 0;
  const balanceColor = isSettled ? theme.text.muted : isOwedToMe ? theme.status.income : theme.status.expense;
  const balanceLabel = isSettled ? 'Settled up' : isOwedToMe ? 'Receivable' : 'Payable';

  const handleRemind = () => {
    if (!person?.phone) return;
    const amountText = formatCurrency(Math.abs(balance.net), settings.currencyCode);
    const firstName = person.name.trim().split(/\s+/)[0];
    const message = isOwedToMe
      ? `📋 *Payment Reminder*\n\nHi ${firstName}, this is an automated reminder that you have an outstanding balance of ${amountText}.\n\n_Sent automatically via FinTrack_`
      : `📋 *Payment Reminder*\n\nHi ${firstName}, this is an automated reminder that I owe you an outstanding balance of ${amountText}.\n\nThis will be settled shortly.\n\n_Sent automatically via FinTrack_`;
    sendWhatsAppReminder(person.phone, message).catch(() => {
      Alert.alert('Couldn’t Open WhatsApp', 'Make sure WhatsApp is installed and try again.');
    });
  };

  const handleDeletePerson = () => {
    Alert.alert('Delete Person', `Remove ${person?.name ?? 'this person'} and all their entries?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removePerson(personId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color={theme.text.primary} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text.primary }]} numberOfLines={1}>
          {person?.name ?? 'Person'}
        </Text>
        <Pressable onPress={handleDeletePerson} hitSlop={12}>
          <Ionicons name="trash-outline" size={22} color={theme.status.expense} />
        </Pressable>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        onRefresh={refresh}
        refreshing={loading}
        ListHeaderComponent={
          <>
            {(person?.phone || person?.photoUri) && (
              <View style={styles.contactRow}>
                {person?.photoUri ? (
                  <Image source={{ uri: person.photoUri }} style={styles.contactAvatarImage} />
                ) : (
                  <View style={[styles.contactAvatar, { backgroundColor: `${theme.accent}22` }]}>
                    <Text style={[styles.contactAvatarText, { color: theme.accent }]}>
                      {(person?.name ?? '?').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                {person?.phone && (
                  <Pressable onPress={() => Linking.openURL(`tel:${person.phone}`)} hitSlop={8}>
                    <Text style={[styles.contactPhone, { color: theme.accent }]}>{person.phone}</Text>
                  </Pressable>
                )}
              </View>
            )}
            <Card style={styles.balanceCard}>
              <Text style={[styles.balanceLabel, { color: theme.text.secondary }]}>{balanceLabel}</Text>
              {!isSettled && (
                <Text style={[styles.balanceAmount, { color: balanceColor }]}>
                  {formatCurrency(Math.abs(balance.net), settings.currencyCode)}
                </Text>
              )}
            </Card>
            <View style={styles.actionRow}>
              {!isSettled && person?.phone && (
                <Pressable onPress={handleRemind} style={[styles.remindButton, { borderColor: '#25D366' }]}>
                  <Ionicons name="logo-whatsapp" size={18} color="#25D366" />
                  <Text style={[styles.remindLabel, { color: '#25D366' }]}>Remind</Text>
                </Pressable>
              )}
              <Pressable
                onPress={() => navigation.navigate('AddLedgerEntry', { personId })}
                style={[styles.addEntryButton, { backgroundColor: theme.accent }]}
              >
                <Ionicons name="add" size={18} color={theme.text.inverse} />
                <Text style={[styles.addEntryLabel, { color: theme.text.inverse }]}>Add Entry</Text>
              </Pressable>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <LedgerEntryListItem
            entry={item}
            currencyCode={settings.currencyCode}
            onToggleSettled={() => setSettled(item.id, !item.settled)}
            onDelete={() => removeEntry(item.id)}
            onPress={() => navigation.navigate('AddLedgerEntry', { personId, entryId: item.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="receipt-outline" title="No entries yet" message="Tap Add Entry to record the first one." />
        }
        contentContainerStyle={entries.length === 0 ? styles.emptyContent : undefined}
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
    flex: 1,
    textAlign: 'center',
  },
  contactRow: {
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  contactAvatar: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactAvatarImage: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
  },
  contactAvatarText: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
  },
  contactPhone: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  balanceCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  balanceLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  balanceAmount: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  addEntryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: 10,
  },
  addEntryLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  remindButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  remindLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  emptyContent: {
    flexGrow: 1,
  },
});

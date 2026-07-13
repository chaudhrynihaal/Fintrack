import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, EmptyState, LedgerEntryListItem } from '../components';
import { formatCurrency } from '../services';
import { useLedger, useSettings } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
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
  const balanceLabel = isSettled ? 'Settled up' : isOwedToMe ? 'Owes you' : 'You owe them';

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
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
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
            <Card style={styles.balanceCard}>
              <Text style={[styles.balanceLabel, { color: theme.text.secondary }]}>{balanceLabel}</Text>
              {!isSettled && (
                <Text style={[styles.balanceAmount, { color: balanceColor }]}>
                  {formatCurrency(Math.abs(balance.net), settings.currencyCode)}
                </Text>
              )}
            </Card>
            <Pressable
              onPress={() => navigation.navigate('AddLedgerEntry', { personId })}
              style={[styles.addEntryButton, { backgroundColor: theme.accent }]}
            >
              <Ionicons name="add" size={18} color={theme.text.inverse} />
              <Text style={[styles.addEntryLabel, { color: theme.text.inverse }]}>Add Entry</Text>
            </Pressable>
          </>
        }
        renderItem={({ item }) => (
          <LedgerEntryListItem
            entry={item}
            currencyCode={settings.currencyCode}
            onToggleSettled={() => setSettled(item.id, !item.settled)}
            onDelete={() => removeEntry(item.id)}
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
  addEntryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 10,
  },
  addEntryLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  emptyContent: {
    flexGrow: 1,
  },
});

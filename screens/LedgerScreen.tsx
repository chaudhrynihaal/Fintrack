import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, EmptyState, PaywallLock, PersonListItem } from '../components';
import { formatCurrency, useLedger, useSettings, useSubscription } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
import { TabScreenProps } from '../types';

type Props = TabScreenProps<'Ledger'>;

export default function LedgerScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { people, loading, refresh, overview, getBalanceForPerson } = useLedger();
  const { settings } = useSettings();
  const { isSubscribed } = useSubscription();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  if (!isSubscribed) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text.primary }]}>Ledger</Text>
        </View>
        <PaywallLock
          title="Ledger is a Premium feature"
          message="Track money owed between you and friends or family, with contact photos and WhatsApp reminders."
          onUnlock={() => navigation.navigate('Paywall')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Ledger</Text>
        <Pressable
          onPress={() => navigation.navigate('AddPerson')}
          hitSlop={12}
          style={[styles.addButton, { backgroundColor: theme.accent }]}
        >
          <Ionicons name="person-add" size={20} color={theme.text.inverse} />
        </Pressable>
      </View>

      <FlatList
        data={people}
        keyExtractor={(item) => item.id}
        onRefresh={refresh}
        refreshing={loading}
        ListHeaderComponent={
          <Card style={styles.overviewCard}>
            <View style={styles.overviewRow}>
              <View style={styles.overviewItem}>
                <Text style={[styles.overviewLabel, { color: theme.text.secondary }]}>Payables</Text>
                <Text style={[styles.overviewAmount, { color: theme.status.expense }]}>
                  {formatCurrency(overview.totalIOwe, settings.currencyCode)}
                </Text>
              </View>
              <View style={[styles.overviewDivider, { backgroundColor: theme.divider }]} />
              <View style={styles.overviewItem}>
                <Text style={[styles.overviewLabel, { color: theme.text.secondary }]}>Receivables</Text>
                <Text style={[styles.overviewAmount, { color: theme.status.income }]}>
                  {formatCurrency(overview.totalOwedToMe, settings.currencyCode)}
                </Text>
              </View>
            </View>
          </Card>
        }
        renderItem={({ item }) => (
          <PersonListItem
            name={item.name}
            phone={item.phone}
            photoUri={item.photoUri}
            balance={getBalanceForPerson(item.id)}
            currencyCode={settings.currencyCode}
            onPress={() => navigation.navigate('PersonDetail', { personId: item.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="people"
            title="No people yet"
            message="Tap the + button to add someone you owe money to or who owes you."
          />
        }
        contentContainerStyle={people.length === 0 ? styles.emptyContent : undefined}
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
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overviewCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overviewItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  overviewDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
  },
  overviewLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  overviewAmount: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  emptyContent: {
    flexGrow: 1,
  },
});

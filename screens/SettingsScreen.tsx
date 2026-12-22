import { useFocusEffect } from '@react-navigation/native';
import Constants from 'expo-constants';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PushTokenCard, SegmentedControl, SettingsRow } from '../components';
import { getCurrencySymbol } from '../constants';
import {
  bankNotificationsService,
  clearAllData,
  exportBackup,
  exportTransactionsCsv,
  importBackup,
  useCategories,
  useSettings,
  useSubscription,
  useTransactions,
} from '../services';
import { ThemeMode, useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
import { TabScreenProps } from '../types';

type Props = TabScreenProps<'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const { theme, mode, setMode } = useTheme();
  const { settings, refresh: refreshSettings, setHideAmounts, setOnboardingDismissed } = useSettings();
  const { categories, refresh: refreshCategories } = useCategories();
  const { transactions, refresh: refreshTransactions } = useTransactions();
  const { isSubscribed, setSubscribed } = useSubscription();

  const [exporting, setExporting] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshSettings();
      refreshCategories();
      refreshTransactions();
    }, [refreshSettings, refreshCategories, refreshTransactions])
  );

  const handleExportCsv = async () => {
    if (!isSubscribed) {
      navigation.navigate('Paywall');
      return;
    }
    if (transactions.length === 0) {
      Alert.alert('No Data', 'There are no transactions to export yet.');
      return;
    }
    setExporting(true);
    try {
      await exportTransactionsCsv(transactions, categories);
    } catch {
      Alert.alert('Export Failed', 'Something went wrong while exporting your data.');
    } finally {
      setExporting(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all transactions, ledger entries, budgets, and reset categories and currency to defaults. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            await Promise.all([refreshSettings(), refreshCategories(), refreshTransactions()]);
            Alert.alert('Data Cleared', 'All your data has been reset.');
          },
        },
      ]
    );
  };

  const handleExportBackup = async () => {
    if (!isSubscribed) {
      navigation.navigate('Paywall');
      return;
    }
    setBackingUp(true);
    try {
      await exportBackup();
    } catch {
      Alert.alert('Backup Failed', 'Something went wrong while creating your backup.');
    } finally {
      setBackingUp(false);
    }
  };

  const handleImportBackup = () => {
    if (!isSubscribed) {
      navigation.navigate('Paywall');
      return;
    }
    Alert.alert(
      'Restore from Backup',
      'This will replace all current data with the contents of the backup file. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            setRestoring(true);
            try {
              const result = await importBackup();
              if (result === 'imported') {
                await Promise.all([refreshSettings(), refreshCategories(), refreshTransactions()]);
                Alert.alert('Restore Complete', 'Your data has been restored from the backup.');
              }
            } catch {
              Alert.alert('Restore Failed', 'This file could not be read as a valid FinTrack backup.');
            } finally {
              setRestoring(false);
            }
          },
        },
      ]
    );
  };

  const handleClearNotifications = () => {
    Alert.alert(
      'Clear Notification History',
      'This removes all bank alert notifications (pending, confirmed, and discarded). This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await bankNotificationsService.clearAll();
            Alert.alert('Cleared', 'Notification history has been cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Settings</Text>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Premium</Text>
        <View style={styles.sectionGroup}>
          <SettingsRow
            icon={isSubscribed ? 'sparkles' : 'sparkles-outline'}
            label={isSubscribed ? 'FinTrack Premium' : 'Upgrade to Premium'}
            value={isSubscribed ? 'Active' : undefined}
            onPress={() => navigation.navigate('Paywall')}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Appearance</Text>
        <View style={[styles.themeCard, { backgroundColor: theme.background.card }]}>
          <SegmentedControl<ThemeMode>
            segments={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'system', label: 'System' },
            ]}
            value={mode}
            onChange={setMode}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Preferences</Text>
        <View style={styles.sectionGroup}>
          <SettingsRow
            icon="cash-outline"
            label="Currency"
            value={`${settings.currencyCode} (${getCurrencySymbol(settings.currencyCode)})`}
            onPress={() => navigation.navigate('CurrencyPicker')}
          />
          <SettingsRow icon="pricetags-outline" label="Manage Categories" onPress={() => navigation.navigate('ManageCategories')} />
          <SettingsRow
            icon="rocket-outline"
            label="Show Getting Started Checklist"
            onPress={async () => {
              await setOnboardingDismissed(false);
              navigation.navigate('Home');
            }}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Privacy</Text>
        <View style={styles.sectionGroup}>
          <SettingsRow
            icon="eye-off-outline"
            label="Hide Amounts by Default"
            toggle={{ value: settings.hideAmounts, onValueChange: setHideAmounts }}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Notifications</Text>
        <View style={styles.sectionGroup}>
          <SettingsRow
            icon="navigate-outline"
            label="Bank Alerts Inbox"
            onPress={() => navigation.navigate('Notifications')}
          />
          <SettingsRow
            icon="notifications-off-outline"
            label="Clear Notification History"
            onPress={handleClearNotifications}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Data</Text>
        <View style={styles.sectionGroup}>
          <SettingsRow
            icon="share-outline"
            label={exporting ? 'Exporting…' : 'Export as CSV'}
            value={isSubscribed ? undefined : 'Premium'}
            onPress={handleExportCsv}
          />
          <SettingsRow
            icon="cloud-upload-outline"
            label={backingUp ? 'Backing Up…' : 'Backup Data'}
            value={isSubscribed ? undefined : 'Premium'}
            onPress={handleExportBackup}
          />
          <SettingsRow
            icon="cloud-download-outline"
            label={restoring ? 'Restoring…' : 'Restore from Backup'}
            value={isSubscribed ? undefined : 'Premium'}
            onPress={handleImportBackup}
          />
          <SettingsRow icon="trash-outline" label="Clear All Data" destructive onPress={handleClearData} />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Developer</Text>
        <View style={styles.sectionGroup}>
          <SettingsRow
            icon="flask-outline"
            label="Simulate Subscription"
            toggle={{ value: isSubscribed, onValueChange: setSubscribed }}
          />
        </View>
        <PushTokenCard />

        <Text style={[styles.footer, { color: theme.text.muted }]}>
          FinTrack v{Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  themeCard: {
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionGroup: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  footer: {
    textAlign: 'center',
    fontSize: fontSize.sm,
    marginTop: spacing.xl,
  },
});

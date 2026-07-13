import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PushTokenCard, SegmentedControl, SettingsRow } from '../components';
import { getCurrencySymbol } from '../constants';
import {
  clearAllData,
  exportTransactionsCsv,
  useCategories,
  useSettings,
  useTransactions,
} from '../services';
import { ThemeMode, useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';
import { TabScreenProps } from '../types';

type Props = TabScreenProps<'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const { theme, mode, setMode } = useTheme();
  const { settings, refresh: refreshSettings } = useSettings();
  const { categories, refresh: refreshCategories } = useCategories();
  const { transactions, refresh: refreshTransactions } = useTransactions();

  const [exporting, setExporting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshSettings();
      refreshCategories();
      refreshTransactions();
    }, [refreshSettings, refreshCategories, refreshTransactions])
  );

  const handleExportCsv = async () => {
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Settings</Text>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Appearance</Text>
        <View style={styles.themeCard}>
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
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Data</Text>
        <View style={styles.sectionGroup}>
          <SettingsRow
            icon="share-outline"
            label={exporting ? 'Exporting…' : 'Export as CSV'}
            onPress={handleExportCsv}
          />
          <SettingsRow icon="trash-outline" label="Clear All Data" destructive onPress={handleClearData} />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Developer</Text>
        <PushTokenCard />

        <Text style={[styles.footer, { color: theme.text.muted }]}>FinTrack v1.0.0</Text>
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

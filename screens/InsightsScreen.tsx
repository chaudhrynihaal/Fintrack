import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, EmptyState } from '../components';
import { computeInsights, useBudgets, useCategories, useSettings, useSubscription, useTransactions } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { TabScreenProps } from '../types';

type Props = TabScreenProps<'Insights'>;

const TREND_INSIGHT_IDS = new Set(['trend-down', 'trend-up']);

export default function InsightsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { transactions, refresh: refreshTransactions } = useTransactions();
  const { budgets, refresh: refreshBudgets } = useBudgets();
  const { categories, refresh: refreshCategories } = useCategories();
  const { settings } = useSettings();
  const { isSubscribed } = useSubscription();

  useFocusEffect(
    useCallback(() => {
      refreshTransactions();
      refreshBudgets();
      refreshCategories();
    }, [refreshTransactions, refreshBudgets, refreshCategories])
  );

  const now = useMemo(() => new Date(), []);
  const monthLabel = useMemo(() => now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), [now]);

  const allInsights = useMemo(
    () => computeInsights(transactions, budgets, categories, settings.currencyCode, now),
    [transactions, budgets, categories, settings.currencyCode, now]
  );
  // Month-over-month trend insights need last month's data, which is a Premium feature.
  const insights = isSubscribed ? allInsights : allInsights.filter((i) => !TREND_INSIGHT_IDS.has(i.id));
  const hasHiddenTrend = !isSubscribed && allInsights.some((i) => TREND_INSIGHT_IDS.has(i.id));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Insights</Text>
        <Text style={[styles.month, { color: theme.text.secondary }]}>{monthLabel}</Text>

        {hasHiddenTrend && (
          <Pressable onPress={() => navigation.navigate('Paywall')}>
            <Card style={styles.insightCard}>
              <View style={[styles.iconCircle, { backgroundColor: `${theme.accent}22` }]}>
                <Ionicons name="lock-closed" size={20} color={theme.accent} />
              </View>
              <View style={styles.insightBody}>
                <Text style={[styles.insightTitle, { color: theme.text.primary }]}>Month-over-month trends</Text>
                <Text style={[styles.insightMessage, { color: theme.text.secondary }]}>
                  See how this month compares to last month with FinTrack Premium.
                </Text>
              </View>
            </Card>
          </Pressable>
        )}

        {insights.length === 0 && !hasHiddenTrend ? (
          <Card style={styles.emptyCard}>
            <EmptyState
              icon="bulb-outline"
              title="Nothing to show yet"
              message="Add a few transactions this month and check back — insights build up as your spending history grows."
            />
          </Card>
        ) : (
          insights.map((insight) => {
            const color = insight.kind === 'positive' ? theme.status.income : theme.status.warning;
            return (
              <Card key={insight.id} style={styles.insightCard}>
                <View style={[styles.iconCircle, { backgroundColor: `${color}22` }]}>
                  <Ionicons name={insight.icon} size={20} color={color} />
                </View>
                <View style={styles.insightBody}>
                  <Text style={[styles.insightTitle, { color: theme.text.primary }]}>{insight.title}</Text>
                  <Text style={[styles.insightMessage, { color: theme.text.secondary }]}>{insight.message}</Text>
                </View>
              </Card>
            );
          })
        )}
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
  },
  month: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.lg,
  },
  emptyCard: {
    marginTop: spacing.md,
  },
  insightCard: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightBody: {
    flex: 1,
    gap: 2,
  },
  insightTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  insightMessage: {
    fontSize: fontSize.sm,
    lineHeight: 19,
  },
});

import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import { radius } from '../theme';

interface BudgetProgressBarProps {
  percentage: number;
}

export default function BudgetProgressBar({ percentage }: BudgetProgressBarProps) {
  const { theme } = useTheme();

  const clamped = Math.min(Math.max(percentage, 0), 1);
  const color = percentage >= 1 ? theme.status.expense : percentage >= 0.7 ? theme.status.warning : theme.status.income;

  return (
    <View style={[styles.track, { backgroundColor: theme.background.secondary }]}>
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});

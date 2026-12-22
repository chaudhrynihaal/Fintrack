import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';
import { fontSize, fontWeight, spacing } from '../theme';

import Card from './Card';

export interface GettingStartedTask {
  key: string;
  label: string;
  done: boolean;
  onPress: () => void;
}

interface GettingStartedCardProps {
  tasks: GettingStartedTask[];
  onDismiss: () => void;
}

export default function GettingStartedCard({ tasks, onDismiss }: GettingStartedCardProps) {
  const { theme } = useTheme();
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.text.primary }]}>Getting Started</Text>
          <Text style={[styles.subtitle, { color: theme.text.muted }]}>
            {doneCount} of {tasks.length} done
          </Text>
        </View>
        <Pressable onPress={onDismiss} hitSlop={12}>
          <Ionicons name="close" size={20} color={theme.text.muted} />
        </Pressable>
      </View>

      <View style={styles.taskList}>
        {tasks.map((task) => (
          <Pressable
            key={task.key}
            onPress={task.onPress}
            disabled={task.done}
            style={styles.taskRow}
          >
            <Ionicons
              name={task.done ? 'checkmark-circle' : 'ellipse-outline'}
              size={22}
              color={task.done ? theme.status.income : theme.text.muted}
            />
            <Text
              style={[
                styles.taskLabel,
                { color: task.done ? theme.text.muted : theme.text.primary },
                task.done && styles.taskLabelDone,
              ]}
            >
              {task.label}
            </Text>
            {!task.done && <Ionicons name="chevron-forward" size={16} color={theme.text.muted} />}
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerText: {
    gap: 2,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  subtitle: {
    fontSize: fontSize.sm,
  },
  taskList: {
    gap: spacing.sm,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  taskLabel: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  taskLabelDone: {
    textDecorationLine: 'line-through',
  },
});

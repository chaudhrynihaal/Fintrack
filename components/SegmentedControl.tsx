import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

interface Segment<T extends string> {
  value: T;
  label: string;
  activeColor?: string;
}

interface SegmentedControlProps<T extends string> {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
}

export default function SegmentedControl<T extends string>({ segments, value, onChange }: SegmentedControlProps<T>) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background.secondary }]}>
      {segments.map((segment) => {
        const isActive = segment.value === value;
        const activeColor = segment.activeColor ?? theme.accent;
        return (
          <Pressable
            key={segment.value}
            onPress={() => onChange(segment.value)}
            style={[styles.segment, isActive && { backgroundColor: activeColor }]}
          >
            <Text
              style={[
                styles.label,
                { color: isActive ? theme.text.inverse : theme.text.secondary },
                isActive && { fontWeight: fontWeight.semibold },
              ]}
            >
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.md,
    padding: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
});

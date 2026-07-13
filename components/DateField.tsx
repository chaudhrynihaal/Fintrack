import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';

interface DateFieldProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
}

export default function DateField({ label, value, onChange }: DateFieldProps) {
  const { theme } = useTheme();
  const [showPicker, setShowPicker] = useState(false);

  const formatted = value.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <View>
      <Text style={[styles.label, { color: theme.text.secondary }]}>{label}</Text>
      <Pressable
        onPress={() => setShowPicker(true)}
        style={[styles.field, { backgroundColor: theme.background.secondary, borderColor: theme.border }]}
      >
        <Ionicons name="calendar-outline" size={18} color={theme.text.secondary} />
        <Text style={[styles.value, { color: theme.text.primary }]}>{formatted}</Text>
      </Pressable>
      {showPicker && (
        <DateTimePicker
          value={value}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          maximumDate={new Date()}
          onChange={(event, selectedDate) => {
            if (Platform.OS === 'android') setShowPicker(false);
            if (event.type === 'dismissed') return;
            if (selectedDate) onChange(selectedDate);
            if (Platform.OS === 'ios' && event.type === 'set') setShowPicker(false);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  value: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
});

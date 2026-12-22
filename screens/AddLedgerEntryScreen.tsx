import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmountInput, DateField, PrimaryButton, SegmentedControl } from '../components';
import { toDateKey, useAnimatedKeyboardHeight, useLedger, useSettings } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { LedgerDirection, StackScreenProps } from '../types';

type Props = StackScreenProps<'AddLedgerEntry'>;

export default function AddLedgerEntryScreen({ navigation, route }: Props) {
  const { theme, colorScheme } = useTheme();
  const { personId, entryId } = route.params;
  const { entries, addEntry, updateEntry, removeEntry } = useLedger();
  const { settings } = useSettings();
  const scrollRef = useRef<ScrollView>(null);
  const keyboardHeightAnim = useAnimatedKeyboardHeight();

  const existing = useMemo(() => entries.find((e) => e.id === entryId), [entries, entryId]);
  const isEditing = Boolean(existing);

  const [direction, setDirection] = useState<LedgerDirection>(existing?.direction ?? 'they_owe');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [date, setDate] = useState(existing ? new Date(existing.date) : new Date());
  const [note, setNote] = useState(existing?.note ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setDirection(existing.direction);
    setAmount(String(existing.amount));
    setDate(new Date(existing.date));
    setNote(existing.note ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing?.id]);

  const amountValue = parseFloat(amount);
  const isValid = !Number.isNaN(amountValue) && amountValue > 0;

  const handleSave = async () => {
    if (!isValid) return;
    setSaving(true);
    try {
      const payload = {
        personId,
        direction,
        amount: amountValue,
        date: toDateKey(date),
        note: note.trim() || undefined,
      };
      if (isEditing && entryId) {
        await updateEntry(entryId, payload);
      } else {
        await addEntry(payload);
      }
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!entryId) return;
    Alert.alert('Delete Entry', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeEntry(entryId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <Animated.View style={[styles.flex, { paddingBottom: keyboardHeightAnim }]}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="close" size={24} color={theme.text.secondary} />
          </Pressable>
          <Text style={[styles.title, { color: theme.text.primary }]}>{isEditing ? 'Edit Entry' : 'Add Entry'}</Text>
          {isEditing ? (
            <Pressable onPress={handleDelete} hitSlop={12}>
              <Ionicons name="trash-outline" size={22} color={theme.status.expense} />
            </Pressable>
          ) : (
            <View style={{ width: 22 }} />
          )}
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <SegmentedControl
            segments={[
              { value: 'they_owe', label: 'Receivable', activeColor: theme.status.income },
              { value: 'i_owe', label: 'Payable', activeColor: theme.status.expense },
            ]}
            value={direction}
            onChange={setDirection}
          />

          <AmountInput value={amount} onChangeText={setAmount} currencyCode={settings.currencyCode} autoFocus={!isEditing} />

          <View style={styles.dateWrapper}>
            <DateField label="Date" value={date} onChange={setDate} />
          </View>

          <Text style={[styles.label, { color: theme.text.secondary }]}>Note (optional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
            placeholder="Add a note"
            placeholderTextColor={theme.text.muted}
            keyboardAppearance={colorScheme}
            style={[
              styles.noteInput,
              { color: theme.text.primary, backgroundColor: theme.background.secondary, borderColor: theme.border },
            ]}
            multiline
          />
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: theme.divider }]}>
          <PrimaryButton
            label={isEditing ? 'Save Changes' : 'Add Entry'}
            onPress={handleSave}
            disabled={!isValid}
            loading={saving}
          />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  dateWrapper: {
    alignSelf: 'flex-start',
    minWidth: 180,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: -spacing.sm,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

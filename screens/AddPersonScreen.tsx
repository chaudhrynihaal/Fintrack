import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Animated, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../components';
import { pickContactAsync, useAnimatedKeyboardHeight, useLedger } from '../services';
import { useTheme } from '../theme';
import { fontSize, fontWeight, radius, spacing } from '../theme';
import { StackScreenProps } from '../types';

type Props = StackScreenProps<'AddPerson'>;

export default function AddPersonScreen({ navigation }: Props) {
  const { theme, colorScheme } = useTheme();
  const { addPerson } = useLedger();
  const keyboardHeightAnim = useAnimatedKeyboardHeight();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);

  const handlePickContact = async () => {
    setPicking(true);
    try {
      const picked = await pickContactAsync();
      if (!picked) return;
      setName(picked.name ?? '');
      setPhone(picked.phone ?? '');
      setPhotoUri(picked.photoUri);
    } catch {
      Alert.alert('Couldn’t Open Contacts', 'Something went wrong reading your contacts.');
    } finally {
      setPicking(false);
    }
  };

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await addPerson({ name: trimmed, phone: phone.trim() || undefined, photoUri });
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background.primary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Add Person</Text>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="close" size={24} color={theme.text.secondary} />
        </Pressable>
      </View>

      <Animated.View style={[styles.flex, { paddingBottom: keyboardHeightAnim }]}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={handlePickContact}
            style={[styles.contactButton, { backgroundColor: theme.background.secondary, borderColor: theme.border }]}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: `${theme.accent}22` }]}>
                <Ionicons name="person" size={18} color={theme.accent} />
              </View>
            )}
            <Text style={[styles.contactButtonText, { color: theme.text.primary }]}>
              {picking ? 'Opening Contacts…' : 'Choose from Contacts'}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={theme.text.muted} />
          </Pressable>

          <Text style={[styles.label, { color: theme.text.secondary, marginTop: spacing.lg }]}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Ahmed"
            placeholderTextColor={theme.text.muted}
            keyboardAppearance={colorScheme}
            style={[
              styles.input,
              { color: theme.text.primary, backgroundColor: theme.background.secondary, borderColor: theme.border },
            ]}
            autoFocus
            returnKeyType="next"
          />

          <Text style={[styles.label, { color: theme.text.secondary, marginTop: spacing.lg }]}>Phone (optional)</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="e.g. 0300 1234567"
            placeholderTextColor={theme.text.muted}
            keyboardAppearance={colorScheme}
            keyboardType="phone-pad"
            style={[
              styles.input,
              { color: theme.text.primary, backgroundColor: theme.background.secondary, borderColor: theme.border },
            ]}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton label="Add Person" onPress={handleSubmit} disabled={!name.trim()} loading={saving} />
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
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  contactButtonText: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
  },
  footer: {
    padding: spacing.lg,
  },
});

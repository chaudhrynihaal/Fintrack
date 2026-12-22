import * as Contacts from 'expo-contacts';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

import { generateId } from './id';

export interface PickedContact {
  name: string;
  phone?: string;
  photoUri?: string;
}

async function persistContactPhoto(sourceUri: string): Promise<string | undefined> {
  const dir = `${FileSystem.documentDirectory}contact-photos/`;
  try {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    const dest = `${dir}${generateId()}.jpg`;
    await FileSystem.copyAsync({ from: sourceUri, to: dest });
    return dest;
  } catch {
    return undefined;
  }
}

// The native contact picker often omits image data on the object it hands back,
// even when the contact has one. Re-fetching by id pulls the full record (including
// the photo) but requires Contacts permission, so this is a best-effort fallback.
async function fetchContactImageUri(id?: string): Promise<string | undefined> {
  if (!id) return undefined;
  try {
    const { granted } = await Contacts.requestPermissionsAsync();
    if (!granted) return undefined;
    const full = await Contacts.getContactByIdAsync(id, [Contacts.Fields.Image]);
    return full?.image?.uri;
  } catch {
    return undefined;
  }
}

export async function pickContactAsync(): Promise<PickedContact | null> {
  // Unlike iOS's picker (which grants scoped access without any permission prompt), Android's
  // presentContactPickerAsync immediately queries the full contact via ContentResolver, which
  // requires READ_CONTACTS at runtime — without it, the native query throws and crashes the app
  // instead of failing gracefully in JS. Request it up front on Android only.
  if (Platform.OS === 'android') {
    const { granted } = await Contacts.requestPermissionsAsync();
    if (!granted) return null;
  }

  const contact = await Contacts.presentContactPickerAsync();
  if (!contact) return null;

  const phone = contact.phoneNumbers?.find((p) => p.isPrimary)?.number ?? contact.phoneNumbers?.[0]?.number;
  const rawImageUri = contact.image?.uri ?? (await fetchContactImageUri(contact.id));
  const photoUri = rawImageUri ? await persistContactPhoto(rawImageUri) : undefined;
  const name =
    contact.name || [contact.firstName, contact.lastName].filter(Boolean).join(' ').trim() || contact.company || '';

  return {
    name,
    phone: phone || undefined,
    photoUri,
  };
}

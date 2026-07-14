import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import { STORAGE_KEYS } from '../constants';

const BACKUP_VERSION = 1;
const KEYS = Object.values(STORAGE_KEYS);

interface BackupFile {
  version: number;
  exportedAt: string;
  data: Record<string, string | null>;
}

export async function exportBackup(): Promise<void> {
  const entries = await AsyncStorage.multiGet(KEYS);
  const data: Record<string, string | null> = {};
  for (const [key, value] of entries) data[key] = value;

  const backup: BackupFile = { version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data };
  const fileName = `fintrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(backup, null, 2), {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Sharing is not available on this device');
  }

  await Sharing.shareAsync(fileUri, { mimeType: 'application/json', dialogTitle: 'Export FinTrack Backup' });
}

export async function importBackup(): Promise<'imported' | 'cancelled'> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (result.canceled || !result.assets?.[0]) return 'cancelled';

  const content = await FileSystem.readAsStringAsync(result.assets[0].uri, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  let backup: BackupFile;
  try {
    backup = JSON.parse(content) as BackupFile;
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  if (!backup || typeof backup !== 'object' || typeof backup.version !== 'number' || !backup.data) {
    throw new Error('This file is not a valid FinTrack backup.');
  }

  const pairs: [string, string][] = KEYS.filter((key) => typeof backup.data[key] === 'string').map((key) => [
    key,
    backup.data[key] as string,
  ]);
  await AsyncStorage.multiSet(pairs);
  return 'imported';
}

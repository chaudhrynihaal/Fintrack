import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import { Category, Transaction } from '../types';

function escapeCsvValue(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildTransactionsCsv(transactions: Transaction[], categories: Category[]): string {
  const categoryById = new Map(categories.map((c) => [c.id, c.name]));
  const header = ['Date', 'Type', 'Category', 'Amount', 'Note', 'Bank'];
  const rows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) => [
      t.date,
      t.type,
      categoryById.get(t.categoryId) ?? 'Other',
      t.amount.toString(),
      t.note ?? '',
      t.bank ?? '',
    ]);

  return [header, ...rows].map((row) => row.map(escapeCsvValue).join(',')).join('\n');
}

export async function exportTransactionsCsv(transactions: Transaction[], categories: Category[]): Promise<void> {
  const csv = buildTransactionsCsv(transactions, categories);
  const fileName = `fintrack-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('Sharing is not available on this device');
  }

  await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'Export Transactions' });
}

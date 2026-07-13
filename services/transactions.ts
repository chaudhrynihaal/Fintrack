import { useCallback, useEffect, useState } from 'react';

import { STORAGE_KEYS } from '../constants';
import { Transaction, TransactionInput } from '../types';

import { getDateGroupLabel } from './format';
import { generateId } from './id';
import { readJSON, writeJSON } from './storage';

export interface TransactionSection {
  title: string;
  data: Transaction[];
}

export function groupTransactionsByDate(transactions: Transaction[]): TransactionSection[] {
  const sorted = [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  );

  const order: string[] = [];
  const map = new Map<string, Transaction[]>();
  for (const t of sorted) {
    if (!map.has(t.date)) {
      map.set(t.date, []);
      order.push(t.date);
    }
    map.get(t.date)!.push(t);
  }

  return order.map((date) => ({ title: getDateGroupLabel(date), data: map.get(date)! }));
}

async function getAll(): Promise<Transaction[]> {
  return readJSON<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
}

async function saveAll(transactions: Transaction[]): Promise<void> {
  await writeJSON(STORAGE_KEYS.TRANSACTIONS, transactions);
}

async function add(input: TransactionInput): Promise<Transaction> {
  const transactions = await getAll();
  const transaction: Transaction = {
    ...input,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  await saveAll([transaction, ...transactions]);
  return transaction;
}

async function update(id: string, updates: Partial<TransactionInput>): Promise<void> {
  const transactions = await getAll();
  await saveAll(transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)));
}

async function remove(id: string): Promise<void> {
  const transactions = await getAll();
  await saveAll(transactions.filter((t) => t.id !== id));
}

async function clearAll(): Promise<void> {
  await writeJSON(STORAGE_KEYS.TRANSACTIONS, []);
}

export const transactionsService = { getAll, add, update, remove, clearAll };

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await transactionsService.getAll();
    setTransactions(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTransaction = useCallback(
    async (input: TransactionInput) => {
      const transaction = await transactionsService.add(input);
      await refresh();
      return transaction;
    },
    [refresh]
  );

  const updateTransaction = useCallback(
    async (id: string, updates: Partial<TransactionInput>) => {
      await transactionsService.update(id, updates);
      await refresh();
    },
    [refresh]
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      await transactionsService.remove(id);
      await refresh();
    },
    [refresh]
  );

  return { transactions, loading, refresh, addTransaction, updateTransaction, removeTransaction };
}

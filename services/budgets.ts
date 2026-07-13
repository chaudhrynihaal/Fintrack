import { useCallback, useEffect, useState } from 'react';

import { STORAGE_KEYS } from '../constants';
import { Budget, BudgetProgress, Transaction } from '../types';

import { generateId } from './id';
import { readJSON, writeJSON } from './storage';

async function getAll(): Promise<Budget[]> {
  return readJSON<Budget[]>(STORAGE_KEYS.BUDGETS, []);
}

async function saveAll(budgets: Budget[]): Promise<void> {
  await writeJSON(STORAGE_KEYS.BUDGETS, budgets);
}

async function upsertForCategory(categoryId: string, monthlyLimit: number): Promise<Budget> {
  const budgets = await getAll();
  const existing = budgets.find((b) => b.categoryId === categoryId);
  if (existing) {
    const updated: Budget = { ...existing, monthlyLimit };
    await saveAll(budgets.map((b) => (b.id === existing.id ? updated : b)));
    return updated;
  }
  const budget: Budget = { id: generateId(), categoryId, monthlyLimit };
  await saveAll([...budgets, budget]);
  return budget;
}

async function remove(id: string): Promise<void> {
  const budgets = await getAll();
  await saveAll(budgets.filter((b) => b.id !== id));
}

async function clearAll(): Promise<void> {
  await writeJSON(STORAGE_KEYS.BUDGETS, []);
}

export const budgetsService = { getAll, upsertForCategory, remove, clearAll };

export function isSameMonth(isoDate: string, reference: Date): boolean {
  const date = new Date(isoDate);
  return date.getFullYear() === reference.getFullYear() && date.getMonth() === reference.getMonth();
}

export function calculateBudgetProgress(
  budget: Budget,
  transactions: Transaction[],
  reference: Date = new Date()
): BudgetProgress {
  const spent = transactions
    .filter((t) => t.type === 'expense' && t.categoryId === budget.categoryId && isSameMonth(t.date, reference))
    .reduce((sum, t) => sum + t.amount, 0);
  const percentage = budget.monthlyLimit > 0 ? spent / budget.monthlyLimit : 0;
  return { categoryId: budget.categoryId, limit: budget.monthlyLimit, spent, percentage };
}

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await budgetsService.getAll();
    setBudgets(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setBudgetForCategory = useCallback(
    async (categoryId: string, monthlyLimit: number) => {
      const budget = await budgetsService.upsertForCategory(categoryId, monthlyLimit);
      await refresh();
      return budget;
    },
    [refresh]
  );

  const removeBudget = useCallback(
    async (id: string) => {
      await budgetsService.remove(id);
      await refresh();
    },
    [refresh]
  );

  const getBudgetForCategory = useCallback(
    (categoryId: string) => budgets.find((b) => b.categoryId === categoryId),
    [budgets]
  );

  return { budgets, loading, refresh, setBudgetForCategory, removeBudget, getBudgetForCategory };
}

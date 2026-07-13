import { useCallback, useEffect, useState } from 'react';

import { DEFAULT_CATEGORIES, STORAGE_KEYS } from '../constants';
import { Category, CategoryInput } from '../types';

import { generateId } from './id';
import { readJSON, writeJSON } from './storage';

function normalizeKind(kind: string): Category['kind'] {
  return kind === 'both' ? 'any' : (kind as Category['kind']);
}

async function getAll(): Promise<Category[]> {
  const stored = await readJSON<Category[] | null>(STORAGE_KEYS.CATEGORIES, null);
  if (stored) return stored.map((c) => ({ ...c, kind: normalizeKind(c.kind) }));
  await writeJSON(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
  return DEFAULT_CATEGORIES;
}

async function saveAll(categories: Category[]): Promise<void> {
  await writeJSON(STORAGE_KEYS.CATEGORIES, categories);
}

async function add(input: CategoryInput): Promise<Category> {
  const categories = await getAll();
  const category: Category = { ...input, id: generateId() };
  await saveAll([...categories, category]);
  return category;
}

async function update(id: string, updates: Partial<CategoryInput>): Promise<void> {
  const categories = await getAll();
  await saveAll(categories.map((c) => (c.id === id ? { ...c, ...updates } : c)));
}

async function remove(id: string): Promise<void> {
  const categories = await getAll();
  await saveAll(categories.filter((c) => c.id !== id));
}

async function resetToDefaults(): Promise<void> {
  await saveAll(DEFAULT_CATEGORIES);
}

export const categoriesService = { getAll, add, update, remove, resetToDefaults };

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await categoriesService.getAll();
    setCategories(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addCategory = useCallback(
    async (input: CategoryInput) => {
      const category = await categoriesService.add(input);
      await refresh();
      return category;
    },
    [refresh]
  );

  const updateCategory = useCallback(
    async (id: string, updates: Partial<CategoryInput>) => {
      await categoriesService.update(id, updates);
      await refresh();
    },
    [refresh]
  );

  const removeCategory = useCallback(
    async (id: string) => {
      await categoriesService.remove(id);
      await refresh();
    },
    [refresh]
  );

  return { categories, loading, refresh, addCategory, updateCategory, removeCategory };
}

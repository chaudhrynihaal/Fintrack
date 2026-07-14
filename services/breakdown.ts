import { Category, CategoryBreakdownRow, Transaction, TransactionType } from '../types';

const FALLBACK_BREAKDOWN_CATEGORY: Category = {
  id: 'other',
  name: 'Other',
  icon: 'ellipsis-horizontal',
  color: '#7F8C8D',
  kind: 'any',
};

export function computeBreakdown(
  transactions: Transaction[],
  type: TransactionType,
  categoryById: Map<string, Category>
): CategoryBreakdownRow[] {
  const byCategory = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== type) continue;
    byCategory.set(t.categoryId, (byCategory.get(t.categoryId) ?? 0) + t.amount);
  }
  const total = Array.from(byCategory.values()).reduce((sum, v) => sum + v, 0);
  return Array.from(byCategory.entries())
    .map(([categoryId, amount]) => ({
      category: categoryById.get(categoryId) ?? { ...FALLBACK_BREAKDOWN_CATEGORY, id: categoryId },
      amount,
      percentage: total > 0 ? amount / total : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

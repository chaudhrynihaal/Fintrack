import { Ionicons } from '@expo/vector-icons';

export type CategoryKind = 'expense' | 'income' | 'saving' | 'any';

export interface Category {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  kind: CategoryKind;
  isDefault?: boolean;
}

export type CategoryInput = Omit<Category, 'id'>;

export interface CategoryBreakdownRow {
  category: Category;
  amount: number;
  percentage: number;
}

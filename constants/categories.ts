import { Category } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', icon: 'fast-food', color: '#E07A5F', kind: 'expense', isDefault: true },
  { id: 'transport', name: 'Transport', icon: 'car', color: '#3D5A80', kind: 'expense', isDefault: true },
  { id: 'bills', name: 'Bills', icon: 'receipt', color: '#8E44AD', kind: 'expense', isDefault: true },
  { id: 'shopping', name: 'Shopping', icon: 'bag', color: '#D68910', kind: 'expense', isDefault: true },
  { id: 'entertainment', name: 'Entertainment', icon: 'game-controller', color: '#C2185B', kind: 'expense', isDefault: true },
  { id: 'health', name: 'Health', icon: 'medkit', color: '#16A085', kind: 'expense', isDefault: true },
  { id: 'income', name: 'Income', icon: 'cash', color: '#1F9D7C', kind: 'income', isDefault: true },
  { id: 'emergency-fund', name: 'Emergency Fund', icon: 'shield-checkmark', color: '#2E6FB8', kind: 'saving', isDefault: true },
  { id: 'investments', name: 'Investments', icon: 'trending-up', color: '#27AE60', kind: 'saving', isDefault: true },
  { id: 'retirement', name: 'Retirement', icon: 'time', color: '#9B59B6', kind: 'saving', isDefault: true },
  { id: 'other', name: 'Other', icon: 'ellipsis-horizontal', color: '#7F8C8D', kind: 'any', isDefault: true },
];

export const FALLBACK_CATEGORY: Category = {
  id: 'other',
  name: 'Other',
  icon: 'ellipsis-horizontal',
  color: '#7F8C8D',
  kind: 'any',
  isDefault: true,
};

export const CATEGORY_ICON_OPTIONS: Category['icon'][] = [
  'fast-food',
  'car',
  'receipt',
  'bag',
  'game-controller',
  'medkit',
  'cash',
  'ellipsis-horizontal',
  'home',
  'gift',
  'airplane',
  'school',
  'fitness',
  'paw',
  'book',
  'wallet',
  'card',
  'restaurant',
  'cart',
  'construct',
  'shield-checkmark',
  'trending-up',
  'time',
  'briefcase',
  'business',
];

export const CATEGORY_COLOR_OPTIONS: string[] = [
  '#E07A5F',
  '#3D5A80',
  '#8E44AD',
  '#D68910',
  '#C2185B',
  '#16A085',
  '#1F9D7C',
  '#7F8C8D',
  '#2980B9',
  '#E74C3C',
  '#F39C12',
  '#27AE60',
  '#9B59B6',
  '#34495E',
  '#2E6FB8',
];

export const CATEGORY_KIND_OPTIONS: { value: Category['kind']; label: string }[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'saving', label: 'Saving' },
  { value: 'any', label: 'Any' },
];

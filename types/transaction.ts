export type TransactionType = 'income' | 'expense' | 'saving';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  date: string;
  note?: string;
  bank?: string;
  /** Only meaningful when type is 'saving'. Undefined is treated as true (deducts from balance). */
  deductFromBalance?: boolean;
  createdAt: string;
}

export type TransactionInput = Omit<Transaction, 'id' | 'createdAt'>;

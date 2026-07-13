export interface Budget {
  id: string;
  categoryId: string;
  monthlyLimit: number;
}

export type BudgetInput = Omit<Budget, 'id'>;

export interface BudgetProgress {
  categoryId: string;
  limit: number;
  spent: number;
  percentage: number;
}

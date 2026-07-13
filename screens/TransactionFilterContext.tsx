import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

export interface TransactionFilters {
  categoryIds: string[];
  startDate: Date | null;
  endDate: Date | null;
}

export const EMPTY_FILTERS: TransactionFilters = { categoryIds: [], startDate: null, endDate: null };

interface TransactionFilterContextValue {
  filters: TransactionFilters;
  setFilters: (filters: TransactionFilters) => void;
}

const TransactionFilterContext = createContext<TransactionFilterContextValue | undefined>(undefined);

export function TransactionFilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<TransactionFilters>(EMPTY_FILTERS);
  const value = useMemo(() => ({ filters, setFilters }), [filters]);

  return <TransactionFilterContext.Provider value={value}>{children}</TransactionFilterContext.Provider>;
}

export function useTransactionFilters(): TransactionFilterContextValue {
  const ctx = useContext(TransactionFilterContext);
  if (!ctx) {
    throw new Error('useTransactionFilters must be used within a TransactionFilterProvider');
  }
  return ctx;
}

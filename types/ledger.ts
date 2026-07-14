export interface Person {
  id: string;
  name: string;
  phone?: string;
  photoUri?: string;
  createdAt: string;
}

export type PersonInput = {
  name: string;
  phone?: string;
  photoUri?: string;
};

export type LedgerDirection = 'i_owe' | 'they_owe';

export interface LedgerEntry {
  id: string;
  personId: string;
  amount: number;
  note?: string;
  date: string;
  direction: LedgerDirection;
  settled: boolean;
  createdAt: string;
}

export type LedgerEntryInput = Omit<LedgerEntry, 'id' | 'createdAt' | 'settled'>;

export interface PersonBalance {
  personId: string;
  theyOweMe: number;
  iOweThem: number;
  net: number;
}

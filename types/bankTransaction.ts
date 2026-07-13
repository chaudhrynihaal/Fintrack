export type BankTransactionDirection = 'debit' | 'credit';

export interface BankNotificationPayload {
  amount: string;
  type: BankTransactionDirection;
  description: string;
  date: string;
  time: string;
  bank?: string;
}

export type BankNotificationStatus = 'pending' | 'confirmed' | 'discarded';

export interface StoredBankNotification {
  id: string;
  payload: BankNotificationPayload;
  receivedAt: string;
  status: BankNotificationStatus;
}

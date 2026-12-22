import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { BankNotificationPayload } from './bankTransaction';
import { CategoryKind } from './category';
import { TransactionType } from './transaction';

export type RootTabParamList = {
  Home: undefined;
  Transactions: undefined;
  Ledger: undefined;
  Budgets: undefined;
  Insights: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<RootTabParamList>;
  AddTransaction: { transactionId?: string } | undefined;
  PersonDetail: { personId: string };
  AddLedgerEntry: { personId: string; entryId?: string };
  ManageCategories: undefined;
  FilterTransactions: undefined;
  AddPerson: undefined;
  SetBudget: { categoryId: string };
  CategoryForm: { categoryId?: string; initialKind?: CategoryKind } | undefined;
  CurrencyPicker: undefined;
  ConfirmBankTransaction: { notificationId: string; payload: BankNotificationPayload };
  CategoryBreakdown: { type: TransactionType };
  Notifications: undefined;
  Paywall: undefined;
};

export type TabScreenProps<T extends keyof RootTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<RootTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type StackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

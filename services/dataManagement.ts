import { bankNotificationsService } from './bankNotifications';
import { budgetsService } from './budgets';
import { categoriesService } from './categories';
import { ledgerService } from './ledger';
import { settingsService } from './settings';
import { transactionsService } from './transactions';

export async function clearAllData(): Promise<void> {
  await Promise.all([
    transactionsService.clearAll(),
    ledgerService.clearAll(),
    budgetsService.clearAll(),
    categoriesService.resetToDefaults(),
    settingsService.reset(),
    bankNotificationsService.clearAll(),
  ]);
}

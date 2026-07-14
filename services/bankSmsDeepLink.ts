import { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import { Linking } from 'react-native';

import { bankNotificationsService } from './bankNotifications';
import { BankNotificationPayload, RootStackParamList } from '../types';

// Separate, independent entry point for bank alerts: an iOS Shortcuts automation opens
// fintrack://bank-sms?text=<raw SMS body>&bank=<optional label> whenever a matching SMS
// arrives. This does not touch the existing push-notification pipeline in
// useBankTransactionListener.ts — both write into the same bankNotificationsService inbox
// so they can be compared side by side.

const DEBIT_KEYWORDS = /\b(debited|debit|spent|withdrawn|purchase[d]?|paid|deducted|charged)\b/i;
const CREDIT_KEYWORDS = /\b(credited|credit|received|deposited)\b/i;
const AMOUNT_PATTERN = /(?:Rs\.?|PKR\.?)\s*([\d,]+(?:\.\d{1,2})?)/i;

const ISO_DATE_PATTERN = /\b(\d{4}-\d{2}-\d{2})\b/;
const NUMERIC_DATE_PATTERN = /\b(\d{1,2})[-/](\d{1,2})[-/](\d{2}|\d{4})\b/;
const TEXT_MONTH_DATE_PATTERN =
  /\b(\d{1,2})[-\s](Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[-\s](\d{2}|\d{4})\b/i;
const MONTH_NUMBERS: Record<string, string> = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12',
};

const TIME_PATTERN = /\b(\d{1,2}:\d{2}(?::\d{2})?(?:\s?(?:AM|PM))?)\b/i;

const DESCRIPTION_PATTERNS: RegExp[] = [
  /received from\s+([^,]+?)(?:\s+in your|\s*,|\s+IBAN|\s+on\b)/i,
  /charged at\s+(.+?)\s+through/i,
  /purchase(?:d)? at\s+(.+?)\s+(?:on|via|through)\b/i,
  /paid to\s+([^,]+?)(?:\s+on|\s*,)/i,
  /withdrawn (?:from|at)\s+(.+?)\s+(?:on|via)\b/i,
];

function pad2(value: string | number): string {
  return String(value).padStart(2, '0');
}

function normalizeYear(year: string): string {
  return year.length === 4 ? year : String(2000 + parseInt(year, 10));
}

function toIsoDate(text: string): string {
  const textMonth = text.match(TEXT_MONTH_DATE_PATTERN);
  if (textMonth) {
    const [, day, monthName, year] = textMonth;
    const month = MONTH_NUMBERS[monthName.slice(0, 3).toLowerCase()];
    if (month) return `${normalizeYear(year)}-${month}-${pad2(day)}`;
  }

  const iso = text.match(ISO_DATE_PATTERN);
  if (iso) return iso[1];

  const numeric = text.match(NUMERIC_DATE_PATTERN);
  if (numeric) {
    const [, day, month, year] = numeric;
    return `${normalizeYear(year)}-${pad2(month)}-${pad2(day)}`;
  }

  return new Date().toISOString().slice(0, 10);
}

function extractDescription(text: string): string {
  for (const pattern of DESCRIPTION_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return text.trim();
}

function parseQueryParams(url: string): Record<string, string> {
  const queryIndex = url.indexOf('?');
  if (queryIndex === -1) return {};
  const params: Record<string, string> = {};
  for (const pair of url.slice(queryIndex + 1).split('&')) {
    if (!pair) continue;
    const [rawKey, rawValue = ''] = pair.split('=');
    params[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue.replace(/\+/g, ' '));
  }
  return params;
}

export function parseBankSms(text: string, bank?: string): BankNotificationPayload | null {
  const amountMatch = text.match(AMOUNT_PATTERN);
  if (!amountMatch) return null;

  const isCredit = CREDIT_KEYWORDS.test(text) && !DEBIT_KEYWORDS.test(text);
  const timeMatch = text.match(TIME_PATTERN);

  return {
    amount: amountMatch[1].replace(/,/g, ''),
    type: isCredit ? 'credit' : 'debit',
    description: extractDescription(text),
    date: toIsoDate(text),
    time: timeMatch ? timeMatch[1] : '',
    bank: bank || undefined,
  };
}

export function useBankSmsDeepLink(navigationRef: NavigationContainerRefWithCurrent<RootStackParamList>) {
  const handledUrls = useRef(new Set<string>());

  useEffect(() => {
    const handleUrl = async (url: string) => {
      if (!url.includes('bank-sms') || handledUrls.current.has(url)) return;
      handledUrls.current.add(url);

      const params = parseQueryParams(url);
      if (!params.text) return;

      const payload = parseBankSms(params.text, params.bank);
      if (!payload) return;

      await bankNotificationsService.add(payload);
      if (navigationRef.isReady()) {
        navigationRef.navigate('Tabs', { screen: 'Notifications' });
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
    });

    const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    return () => subscription.remove();
  }, [navigationRef]);
}

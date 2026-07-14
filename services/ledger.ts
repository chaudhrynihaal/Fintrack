import { useCallback, useEffect, useMemo, useState } from 'react';

import { STORAGE_KEYS } from '../constants';
import { LedgerEntry, LedgerEntryInput, Person, PersonBalance, PersonInput } from '../types';

import { generateId } from './id';
import { readJSON, writeJSON } from './storage';

async function getAllPeople(): Promise<Person[]> {
  return readJSON<Person[]>(STORAGE_KEYS.PEOPLE, []);
}

async function saveAllPeople(people: Person[]): Promise<void> {
  await writeJSON(STORAGE_KEYS.PEOPLE, people);
}

async function addPerson(input: PersonInput): Promise<Person> {
  const people = await getAllPeople();
  const person: Person = { ...input, id: generateId(), createdAt: new Date().toISOString() };
  await saveAllPeople([...people, person]);
  return person;
}

async function removePerson(id: string): Promise<void> {
  const people = await getAllPeople();
  await saveAllPeople(people.filter((p) => p.id !== id));
  const entries = await getAllEntries();
  await saveAllEntries(entries.filter((e) => e.personId !== id));
}

async function getAllEntries(): Promise<LedgerEntry[]> {
  return readJSON<LedgerEntry[]>(STORAGE_KEYS.LEDGER_ENTRIES, []);
}

async function saveAllEntries(entries: LedgerEntry[]): Promise<void> {
  await writeJSON(STORAGE_KEYS.LEDGER_ENTRIES, entries);
}

async function addEntry(input: LedgerEntryInput): Promise<LedgerEntry> {
  const entries = await getAllEntries();
  const entry: LedgerEntry = {
    ...input,
    id: generateId(),
    settled: false,
    createdAt: new Date().toISOString(),
  };
  await saveAllEntries([entry, ...entries]);
  return entry;
}

async function updateEntry(id: string, updates: Partial<LedgerEntryInput>): Promise<void> {
  const entries = await getAllEntries();
  await saveAllEntries(entries.map((e) => (e.id === id ? { ...e, ...updates } : e)));
}

async function setSettled(id: string, settled: boolean): Promise<void> {
  const entries = await getAllEntries();
  await saveAllEntries(entries.map((e) => (e.id === id ? { ...e, settled } : e)));
}

async function removeEntry(id: string): Promise<void> {
  const entries = await getAllEntries();
  await saveAllEntries(entries.filter((e) => e.id !== id));
}

async function clearAll(): Promise<void> {
  await writeJSON(STORAGE_KEYS.PEOPLE, []);
  await writeJSON(STORAGE_KEYS.LEDGER_ENTRIES, []);
}

export const ledgerService = {
  getAllPeople,
  addPerson,
  removePerson,
  getAllEntries,
  addEntry,
  updateEntry,
  setSettled,
  removeEntry,
  clearAll,
};

export function calculatePersonBalance(personId: string, entries: LedgerEntry[]): PersonBalance {
  const outstanding = entries.filter((e) => e.personId === personId && !e.settled);
  const theyOweMe = outstanding.filter((e) => e.direction === 'they_owe').reduce((sum, e) => sum + e.amount, 0);
  const iOweThem = outstanding.filter((e) => e.direction === 'i_owe').reduce((sum, e) => sum + e.amount, 0);
  return { personId, theyOweMe, iOweThem, net: theyOweMe - iOweThem };
}

export function useLedger() {
  const [people, setPeople] = useState<Person[]>([]);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [peopleData, entriesData] = await Promise.all([ledgerService.getAllPeople(), ledgerService.getAllEntries()]);
    setPeople(peopleData);
    setEntries(entriesData);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addPerson = useCallback(
    async (input: PersonInput) => {
      const person = await ledgerService.addPerson(input);
      await refresh();
      return person;
    },
    [refresh]
  );

  const removePerson = useCallback(
    async (id: string) => {
      await ledgerService.removePerson(id);
      await refresh();
    },
    [refresh]
  );

  const addEntry = useCallback(
    async (input: LedgerEntryInput) => {
      const entry = await ledgerService.addEntry(input);
      await refresh();
      return entry;
    },
    [refresh]
  );

  const updateEntry = useCallback(
    async (id: string, updates: Partial<LedgerEntryInput>) => {
      await ledgerService.updateEntry(id, updates);
      await refresh();
    },
    [refresh]
  );

  const setSettled = useCallback(
    async (id: string, settled: boolean) => {
      await ledgerService.setSettled(id, settled);
      await refresh();
    },
    [refresh]
  );

  const removeEntry = useCallback(
    async (id: string) => {
      await ledgerService.removeEntry(id);
      await refresh();
    },
    [refresh]
  );

  const balances = useMemo<PersonBalance[]>(
    () => people.map((p) => calculatePersonBalance(p.id, entries)),
    [people, entries]
  );

  const overview = useMemo(() => {
    const outstanding = entries.filter((e) => !e.settled);
    const totalOwedToMe = outstanding.filter((e) => e.direction === 'they_owe').reduce((sum, e) => sum + e.amount, 0);
    const totalIOwe = outstanding.filter((e) => e.direction === 'i_owe').reduce((sum, e) => sum + e.amount, 0);
    return { totalOwedToMe, totalIOwe };
  }, [entries]);

  const getEntriesForPerson = useCallback(
    (personId: string) =>
      entries
        .filter((e) => e.personId === personId)
        .sort((a, b) => {
          if (a.settled !== b.settled) return a.settled ? 1 : -1;
          return b.date.localeCompare(a.date);
        }),
    [entries]
  );

  const getBalanceForPerson = useCallback(
    (personId: string) => balances.find((b) => b.personId === personId) ?? { personId, theyOweMe: 0, iOweThem: 0, net: 0 },
    [balances]
  );

  return {
    people,
    entries,
    loading,
    refresh,
    addPerson,
    removePerson,
    addEntry,
    updateEntry,
    setSettled,
    removeEntry,
    balances,
    overview,
    getEntriesForPerson,
    getBalanceForPerson,
  };
}

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetwork } from './NetworkContext';

export type LocalEntry = {
  id: string;
  type: 'receita' | 'despesa';
  amount: number; // em reais
  category: string;
  vehicle?: string;
  date: string;
  createdAt: number;
  pendingSync: boolean;
};

type EntriesValue = {
  entries: LocalEntry[];
  pendingCount: number;
  addEntry: (e: Omit<LocalEntry, 'id' | 'createdAt' | 'pendingSync'>) => void;
};

const Ctx = createContext<EntriesValue | null>(null);
const KEY = '@trackwise/entries';

export function EntriesProvider({ children }: { children: React.ReactNode }) {
  const { online } = useNetwork();
  const [entries, setEntries] = useState<LocalEntry[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setEntries(JSON.parse(v)); }).catch(() => {});
  }, []);

  const persist = (next: LocalEntry[]) => {
    setEntries(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  // Ao reconectar, marca os lançamentos como sincronizados.
  useEffect(() => {
    if (online) {
      setEntries((prev) => {
        if (!prev.some((e) => e.pendingSync)) return prev;
        const next = prev.map((e) => ({ ...e, pendingSync: false }));
        AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    }
  }, [online]);

  const value = useMemo<EntriesValue>(
    () => ({
      entries,
      pendingCount: entries.filter((e) => e.pendingSync).length,
      addEntry: (e) => {
        const item: LocalEntry = { ...e, id: `e${Date.now()}`, createdAt: Date.now(), pendingSync: !online };
        persist([item, ...entries]);
      },
    }),
    [entries, online],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEntries() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useEntries deve ser usado dentro de <EntriesProvider>');
  return ctx;
}

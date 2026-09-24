import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetwork } from './NetworkContext';
import { dbEnabled, dbAddFinanceEntry } from '@/services/db';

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
  /** Incrementa a cada escrita bem-sucedida no banco (para as telas recarregarem). */
  dbRev: number;
};

const Ctx = createContext<EntriesValue | null>(null);
const KEY = '@trackwise/entries';

export function EntriesProvider({ children }: { children: React.ReactNode }) {
  const { online } = useNetwork();
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const [dbRev, setDbRev] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setEntries(JSON.parse(v)); }).catch(() => {});
    // Limpeza única: a antiga fila REST ("outbox") apontava para um endpoint
    // inexistente e nunca esvaziava, crescendo sem limite no dispositivo.
    AsyncStorage.removeItem('@trackwise/outbox').catch(() => {});
  }, []);

  const persist = (next: LocalEntry[]) => {
    setEntries(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  const removeLocal = (id: string) =>
    setEntries((prev) => {
      const next = prev.filter((x) => x.id !== id);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

  // Envia um lançamento para o Data Connect. Retorna true se persistiu no banco.
  const pushToDb = async (item: LocalEntry): Promise<boolean> => {
    if (!dbEnabled) return false;
    try {
      const iso = new Date(item.createdAt).toISOString().slice(0, 10);
      await dbAddFinanceEntry({
        kind: item.type,
        category: item.category,
        amount: item.amount,
        date: iso,
        note: item.vehicle ? `${item.category} · ${item.vehicle}` : item.category,
      });
      return true;
    } catch {
      return false;
    }
  };

  // Ao reconectar: sincroniza a fila offline com o banco (ou, sem banco, apenas marca como sincronizado).
  useEffect(() => {
    if (!online) return;
    if (!dbEnabled) {
      setEntries((prev) => {
        if (!prev.some((e) => e.pendingSync)) return prev;
        const next = prev.map((e) => ({ ...e, pendingSync: false }));
        AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
      return;
    }
    (async () => {
      let synced = false;
      for (const e of entries.filter((x) => x.pendingSync)) {
        if (await pushToDb(e)) { removeLocal(e.id); synced = true; }
      }
      if (synced) setDbRev((r) => r + 1);
    })();
  }, [online]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<EntriesValue>(
    () => ({
      entries,
      pendingCount: entries.filter((e) => e.pendingSync).length,
      dbRev,
      addEntry: (e) => {
        const item: LocalEntry = { ...e, id: `e${Date.now()}`, createdAt: Date.now(), pendingSync: true };
        persist([item, ...entries]); // otimista: aparece na hora
        if (online && dbEnabled) {
          pushToDb(item).then((ok) => {
            if (ok) { removeLocal(item.id); setDbRev((r) => r + 1); } // saiu da fila -> agora vive no banco
          });
        }
      },
    }),
    [entries, online, dbRev],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEntries() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useEntries deve ser usado dentro de <EntriesProvider>');
  return ctx;
}

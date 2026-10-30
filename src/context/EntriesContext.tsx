import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetwork } from './NetworkContext';
import { useAuth } from './AuthContext';
import { dbEnabled, dbAddFinanceEntry } from '@/services/db';

export type LocalEntry = {
  id: string;
  /** "empresa:email" de quem lançou. A fila é do aparelho, mas cada lançamento só
   *  aparece e só sobe para o banco na sessão de quem o criou — se outra pessoa
   *  entrar no mesmo celular, não envia em nome dela. */
  owner?: string;
  type: 'receita' | 'despesa';
  amount: number; // em reais
  category: string;
  vehicle?: string;
  date: string; // rótulo curto para exibição
  /** Data do lançamento (AAAA-MM-DD) escolhida pela pessoa. Lançamentos antigos
   *  na fila não têm — aí vale o dia em que foram criados. */
  isoDate?: string;
  createdAt: number;
  pendingSync: boolean;
};

type EntriesValue = {
  entries: LocalEntry[];
  pendingCount: number;
  addEntry: (e: Omit<LocalEntry, 'id' | 'createdAt' | 'pendingSync' | 'owner'>) => void;
  /** Incrementa a cada escrita bem-sucedida no banco (para as telas recarregarem). */
  dbRev: number;
};

const Ctx = createContext<EntriesValue | null>(null);
const KEY = '@trackwise/entries';

/** AAAA-MM-DD no fuso do aparelho (toISOString é UTC e erra o dia à noite). */
function localIso(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function EntriesProvider({ children }: { children: React.ReactNode }) {
  const { online } = useNetwork();
  const { user } = useAuth();
  const owner = user ? `${user.companyId}:${user.email.toLowerCase()}` : null;
  const [allEntries, setEntries] = useState<LocalEntry[]>([]);
  const entries = useMemo(() => allEntries.filter((e) => owner && e.owner === owner), [allEntries, owner]);
  const [dbRev, setDbRev] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setEntries(JSON.parse(v)); }).catch(() => {});
    // Limpeza única: a antiga fila REST ("outbox") apontava para um endpoint
    // inexistente e nunca esvaziava, crescendo sem limite no dispositivo.
    AsyncStorage.removeItem('@trackwise/outbox').catch(() => {});
  }, []);

  const prepend = (item: LocalEntry) =>
    setEntries((prev) => {
      const next = [item, ...prev];
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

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
      const iso = item.isoDate ?? localIso(item.createdAt);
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
    if (!online || !owner) return;
    if (!dbEnabled) {
      setEntries((prev) => {
        if (!prev.some((e) => e.pendingSync && e.owner === owner)) return prev;
        const next = prev.map((e) => (e.owner === owner ? { ...e, pendingSync: false } : e));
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
  }, [online, owner]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<EntriesValue>(
    () => ({
      entries,
      pendingCount: entries.filter((e) => e.pendingSync).length,
      dbRev,
      addEntry: (e) => {
        if (!owner) return;
        const item: LocalEntry = { ...e, id: `e${Date.now()}`, owner, createdAt: Date.now(), pendingSync: true };
        prepend(item); // otimista: aparece na hora
        if (online && dbEnabled) {
          pushToDb(item).then((ok) => {
            if (ok) { removeLocal(item.id); setDbRev((r) => r + 1); } // saiu da fila -> agora vive no banco
          });
        }
      },
    }),
    [entries, online, dbRev, owner],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEntries() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useEntries deve ser usado dentro de <EntriesProvider>');
  return ctx;
}

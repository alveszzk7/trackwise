import { useEffect, useMemo, useState } from 'react';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { daysUntilDue, payableStatus } from '@/services/fleetMetrics';
import { brl } from '@/services/projections';
import { dbEnabled, dbListPayables } from '@/services/db';
import { useAuth } from '@/context/AuthContext';

/** Antecedência do alerta de vencimento (dias), lembrada entre sessões. */
export const LEAD_KEY = '@trackwise/dueLeadDays';
export const LEAD_OPTIONS = [7, 10, 15];

// Notificação local só existe fora do Expo Go (precisa do módulo nativo).
const AVAILABLE = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

export type ReminderItem = {
  id: string;
  kind: string; // pagar | receber
  description: string;
  amount: number;
  dueDate: string; // ISO
  paidAt?: string | null;
};

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmt = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return m ? `${String(d).padStart(2, '0')}/${MONTHS[m - 1]}` : iso;
};

/**
 * Agenda um lembrete local `leadDays` antes do vencimento de cada conta em
 * aberto (às 9h). Reagenda sempre que a lista ou a antecedência mudam.
 *
 * O expo-notifications é importado dinamicamente para não carregar o módulo
 * nativo no Expo Go.
 */
export function useDueReminders(list: ReminderItem[], leadDays: number, enabled = true) {
  // Assinatura estável: evita reagendar a cada render por identidade de array.
  const sig = useMemo(
    () => list.map((p) => `${p.id}:${p.dueDate}:${p.paidAt ?? ''}`).join('|'),
    [list],
  );

  useEffect(() => {
    if (!AVAILABLE || !enabled) return;
    let cancelled = false;

    (async () => {
      try {
        const notif = await import('@/services/notifications');
        await notif.cancelByPrefix('due:'); // só os lembretes de contas
        if (cancelled) return;

        const today = new Date().toISOString().slice(0, 10);
        for (const p of list) {
          if (payableStatus(p, today) === 'pago') continue;
          const faltam = daysUntilDue(p.dueDate, today);
          // já venceu ou vence hoje: o app já destaca na tela, não precisa agendar
          if (faltam <= 0) continue;

          const quando = new Date(`${p.dueDate}T09:00:00`);
          quando.setDate(quando.getDate() - leadDays);

          const tipo = p.kind === 'receber' ? 'a receber' : 'a pagar';
          await notif.scheduleAt(
            `Conta ${tipo} vence em ${leadDays} dia${leadDays > 1 ? 's' : ''}`,
            `${p.description} · ${brl(p.amount)} · vence ${fmt(p.dueDate)}`,
            quando,
            { payableId: p.id },
            `due:${p.id}`,
          );
          if (cancelled) return;
        }
      } catch {
        /* sem permissão ou sem suporte: silencioso */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sig, leadDays, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Reagenda os lembretes a CADA ABERTURA do app (não só quando a tela de Contas
 * é visitada). Como o agendamento fica guardado no Android, os avisos disparam
 * na data mesmo que o app não seja aberto nesse meio-tempo.
 *
 * Roda assim que houver usuário autenticado — sem sessão não há acesso ao banco.
 */
export function useDueRemindersBootstrap() {
  const { user } = useAuth();
  const [items, setItems] = useState<ReminderItem[]>([]);
  const [leadDays, setLeadDays] = useState(7);

  useEffect(() => {
    if (!AVAILABLE || !user || !dbEnabled) return;
    let alive = true;

    (async () => {
      try {
        const saved = Number(await AsyncStorage.getItem(LEAD_KEY));
        if (alive && LEAD_OPTIONS.includes(saved)) setLeadDays(saved);
        const rows = await dbListPayables(200);
        if (alive) setItems(rows);
      } catch {
        /* offline ou sem permissão de leitura: mantém o que já estava agendado */
      }
    })();

    return () => {
      alive = false;
    };
  }, [user?.email]); // eslint-disable-line react-hooks/exhaustive-deps

  useDueReminders(items, leadDays, items.length > 0);
}

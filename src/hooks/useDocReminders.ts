import { useEffect, useMemo, useState } from 'react';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { documentStatus, docLabel, type DocLike } from '@/services/documents';
import { dbEnabled, dbListDocuments } from '@/services/db';
import { useAuth } from '@/context/AuthContext';

// Notificação local só existe fora do Expo Go (precisa do módulo nativo).
const AVAILABLE = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

// Avisa nestes marcos, em dias, antes do vencimento.
const LEADS = [30, 7];

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmt = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return m ? `${String(d).padStart(2, '0')}/${MONTHS[m - 1]}` : iso;
};

/**
 * Agenda lembretes locais para os documentos que vão vencer (30 e 7 dias antes,
 * às 9h). Usa o prefixo "doc:" para não colidir com os lembretes de contas.
 */
export function useDocReminders(list: DocLike[], enabled = true) {
  const sig = useMemo(() => list.map((d) => `${d.id}:${d.dueDate}`).join('|'), [list]);

  useEffect(() => {
    if (!AVAILABLE || !enabled) return;
    let cancelled = false;

    (async () => {
      try {
        const notif = await import('@/services/notifications');
        await notif.cancelByPrefix('doc:');
        if (cancelled) return;

        const today = new Date().toISOString().slice(0, 10);
        for (const doc of list) {
          const { status } = documentStatus(doc.dueDate, today);
          if (status === 'vencido') continue; // já venceu: a tela destaca

          const alvo = doc.vehiclePlate || doc.driverName || 'frota';
          for (const lead of LEADS) {
            const quando = new Date(`${doc.dueDate}T09:00:00`);
            quando.setDate(quando.getDate() - lead);
            await notif.scheduleAt(
              `${docLabel(doc.type, doc.label)} vence em ${lead} dia${lead > 1 ? 's' : ''}`,
              `${alvo} · vence ${fmt(doc.dueDate)}`,
              quando,
              { docId: doc.id },
              `doc:${doc.id}:${lead}`,
            );
            if (cancelled) return;
          }
        }
      } catch {
        /* sem permissão/suporte: silencioso */
      }
    })();

    return () => { cancelled = true; };
  }, [sig, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Reagenda os avisos de documentos a cada abertura do app (roda com usuário logado). */
export function useDocRemindersBootstrap() {
  const { user } = useAuth();
  const [items, setItems] = useState<DocLike[]>([]);

  useEffect(() => {
    if (!AVAILABLE || !user || !dbEnabled) return;
    let alive = true;
    (async () => {
      try {
        const rows = await dbListDocuments();
        if (alive) {
          setItems(rows.map((d) => ({
            id: d.id, scope: d.scope, type: d.type, label: d.label, dueDate: d.dueDate,
            vehiclePlate: d.vehicle?.plate ?? null, driverName: d.driver?.name ?? null,
          })));
        }
      } catch {
        /* offline: mantém o que já estava agendado */
      }
    })();
    return () => { alive = false; };
  }, [user?.email]); // eslint-disable-line react-hooks/exhaustive-deps

  useDocReminders(items, items.length > 0);
}

import { useEffect, useState } from 'react';
import {
  dbEnabled, dbListPayables, dbListVehicles, dbListMaintenancePlans, dbListMaintenanceOrders, dbListDocuments,
} from '@/services/db';
import { payablesSummary } from '@/services/fleetMetrics';
import { fleetMaintenance, type PlanLike, type OrderLike } from '@/services/maintenance';
import { documentsSummary } from '@/services/documents';

export type AlertCounts = {
  loading: boolean;
  billsOverdue: number;
  billsSoon: number;
  maintOverdue: number;
  maintSoon: number;
  docsOverdue: number;
  docsSoon: number;
  total: number;
};

const EMPTY: Omit<AlertCounts, 'loading'> = {
  billsOverdue: 0, billsSoon: 0, maintOverdue: 0, maintSoon: 0, docsOverdue: 0, docsSoon: 0, total: 0,
};

/**
 * Consolida os alertas do banco para a home: contas (finance), manutenção e
 * documentos (fleet). Busca só o que o perfil pode ver.
 */
export function useAlerts({ finance, fleet }: { finance: boolean; fleet: boolean }): AlertCounts {
  const [state, setState] = useState<AlertCounts>({ ...EMPTY, loading: true });

  useEffect(() => {
    if (!dbEnabled || (!finance && !fleet)) { setState({ ...EMPTY, loading: false }); return; }
    let alive = true;
    const today = new Date().toISOString().slice(0, 10);

    (async () => {
      const next = { ...EMPTY };
      try {
        if (finance) {
          const payables = await dbListPayables(200).catch(() => []);
          const s = payablesSummary(payables, today);
          next.billsOverdue = s.overdueCount;
          next.billsSoon = s.dueSoonCount;
        }
        if (fleet) {
          const [vehicles, plans, orders, docs] = await Promise.all([
            dbListVehicles().catch(() => []),
            dbListMaintenancePlans().catch(() => []),
            dbListMaintenanceOrders(200).catch(() => []),
            dbListDocuments().catch(() => []),
          ]);
          const vehicleKm: Record<string, number | null> = {};
          for (const v of vehicles) vehicleKm[v.id] = v.odometerKm ?? null;
          const planLikes: PlanLike[] = plans.map((p) => ({
            id: p.id, vehicleId: p.vehicle?.id ?? null, type: p.type, label: p.label,
            intervalKm: p.intervalKm, intervalDays: p.intervalDays, active: p.active,
          }));
          const orderLikes: OrderLike[] = orders.map((o) => ({ vehicleId: o.vehicle?.id ?? null, type: o.type, date: o.date, odometerKm: o.odometerKm }));
          const m = fleetMaintenance(planLikes, orderLikes, vehicleKm, today);
          next.maintOverdue = m.filter((x) => x.status === 'vencido').length;
          next.maintSoon = m.filter((x) => x.status === 'proximo').length;

          const ds = documentsSummary(docs.map((d) => ({ type: d.type, dueDate: d.dueDate })), today);
          next.docsOverdue = ds.overdue;
          next.docsSoon = ds.soon;
        }
      } catch {
        /* offline: mantém zeros */
      }
      next.total = next.billsOverdue + next.billsSoon + next.maintOverdue + next.maintSoon + next.docsOverdue + next.docsSoon;
      if (alive) setState({ ...next, loading: false });
    })();

    return () => { alive = false; };
  }, [finance, fleet]);

  return state;
}

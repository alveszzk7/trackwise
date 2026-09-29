import { useEffect, useState } from 'react';
import {
  dbEnabled, dbListPayables, dbListVehicles, dbListMaintenancePlans, dbListMaintenanceOrders, dbListDocuments,
} from '@/services/db';
import { payableStatus, daysUntilDue } from '@/services/fleetMetrics';
import { fleetMaintenance, maintenanceLabel, type PlanLike, type OrderLike } from '@/services/maintenance';
import { rankDocuments, docLabel } from '@/services/documents';
import { brl } from '@/services/projections';

export type NotifKind = 'finance' | 'maintenance' | 'alert' | 'ok';
export type NotifItem = {
  id: string;
  kind: NotifKind;
  title: string;
  desc: string;
  when: string;
  urgency: number; // menor = mais urgente (ordenação)
  route: string;
};

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmt = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return m ? `${String(d).padStart(2, '0')}/${MONTHS[m - 1]}` : iso; };
const whenDays = (days: number) =>
  days < 0 ? `há ${Math.abs(days)} dia${Math.abs(days) === 1 ? '' : 's'}` : days === 0 ? 'hoje' : `em ${days} dia${days === 1 ? '' : 's'}`;

/** Monta a lista de notificações a partir dos dados reais do banco. */
export function useNotifications({ finance, fleet }: { finance: boolean; fleet: boolean }): { loading: boolean; items: NotifItem[] } {
  const [state, setState] = useState<{ loading: boolean; items: NotifItem[] }>({ loading: true, items: [] });

  useEffect(() => {
    if (!dbEnabled || (!finance && !fleet)) { setState({ loading: false, items: [] }); return; }
    let alive = true;
    const today = new Date().toISOString().slice(0, 10);

    (async () => {
      const items: NotifItem[] = [];
      try {
        if (finance) {
          const payables = await dbListPayables(200).catch(() => []);
          for (const p of payables) {
            if (payableStatus(p, today) === 'pago') continue;
            const days = daysUntilDue(p.dueDate, today);
            if (days > 15) continue; // só o que está próximo ou vencido
            const tipo = p.kind === 'receber' ? 'a receber' : 'a pagar';
            items.push({
              id: `pay:${p.id}`, kind: 'finance',
              title: `Conta ${tipo} ${days < 0 ? 'vencida' : 'a vencer'}`,
              desc: `${p.description} · ${brl(p.amount)} · vence ${fmt(p.dueDate)}`,
              when: whenDays(days), urgency: days, route: '/contas',
            });
          }
        }
        if (fleet) {
          const [vehicles, plans, orders, docs] = await Promise.all([
            dbListVehicles().catch(() => []), dbListMaintenancePlans().catch(() => []),
            dbListMaintenanceOrders(200).catch(() => []), dbListDocuments().catch(() => []),
          ]);
          const vehicleKm: Record<string, number | null> = {};
          for (const v of vehicles) vehicleKm[v.id] = v.odometerKm ?? null;
          const planLikes: PlanLike[] = plans.map((p) => ({ id: p.id, vehicleId: p.vehicle?.id ?? null, vehiclePlate: p.vehicle?.plate ?? null, type: p.type, label: p.label, intervalKm: p.intervalKm, intervalDays: p.intervalDays, active: p.active }));
          const orderLikes: OrderLike[] = orders.map((o) => ({ vehicleId: o.vehicle?.id ?? null, type: o.type, date: o.date, odometerKm: o.odometerKm }));
          for (const m of fleetMaintenance(planLikes, orderLikes, vehicleKm, today)) {
            if (m.status !== 'vencido' && m.status !== 'proximo') continue;
            const partes = [
              m.kmRemaining != null ? (m.kmRemaining >= 0 ? `faltam ${Math.round(m.kmRemaining)} km` : `${Math.abs(Math.round(m.kmRemaining))} km além`) : null,
              m.daysRemaining != null ? whenDays(m.daysRemaining) : null,
            ].filter(Boolean).join(' · ');
            items.push({
              id: `mnt:${m.plan.id}`, kind: 'maintenance',
              title: `${maintenanceLabel(m.plan.type, m.plan.label)}${m.status === 'vencido' ? ' vencida' : ''}`,
              desc: `${m.plan.vehiclePlate ?? 'Frota'} · ${partes || 'revisão'}`,
              when: m.status === 'vencido' ? 'vencida' : 'em breve',
              urgency: (m.daysRemaining ?? (m.kmRemaining != null ? m.kmRemaining / 100 : 99)) - (m.status === 'vencido' ? 1000 : 0),
              route: '/manutencao',
            });
          }
          const docList = docs.map((d) => ({ id: d.id, type: d.type, label: d.label, dueDate: d.dueDate, vehiclePlate: d.vehicle?.plate ?? null, driverName: d.driver?.name ?? null }));
          for (const d of rankDocuments(docList, today)) {
            if (d.status === 'em-dia') continue;
            const alvo = d.vehiclePlate || d.driverName || 'Empresa';
            items.push({
              id: `doc:${d.id}`, kind: 'alert',
              title: `${docLabel(d.type, d.label)} ${d.daysRemaining < 0 ? 'vencido' : 'a vencer'}`,
              desc: `${alvo} · vence ${fmt(d.dueDate)}`,
              when: whenDays(d.daysRemaining), urgency: d.daysRemaining, route: '/documentos',
            });
          }
        }
      } catch {
        /* offline */
      }
      items.sort((a, b) => a.urgency - b.urgency);
      if (alive) setState({ loading: false, items });
    })();

    return () => { alive = false; };
  }, [finance, fleet]);

  return state;
}

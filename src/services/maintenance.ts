import { daysUntilDue } from './fleetMetrics';

/**
 * Manutenção preventiva — status por REGRAS.
 *
 * Plano = a regra ("a cada X km ou X dias"). Ordem = o serviço feito.
 * O status compara a ÚLTIMA ordem daquele tipo/veículo com o hodômetro atual
 * e a data de hoje, e diz se está em dia, próximo ou vencido.
 */

export type PlanLike = {
  id?: string;
  vehicleId?: string | null;
  vehiclePlate?: string | null;
  type: string;
  label?: string | null;
  intervalKm?: number | null;
  intervalDays?: number | null;
  active?: boolean | null;
};

export type OrderLike = {
  vehicleId?: string | null;
  type: string;
  date: string; // ISO (YYYY-MM-DD)
  odometerKm?: number | null;
};

export type MaintStatus = 'em-dia' | 'proximo' | 'vencido' | 'sem-registro';

export type MaintenanceResult = {
  plan: PlanLike;
  status: MaintStatus;
  kmRemaining: number | null; // km até vencer (negativo = passou)
  daysRemaining: number | null; // dias até vencer (negativo = passou)
  nextKm: number | null;
  nextDate: string | null;
  lastDate: string | null;
  lastKm: number | null;
};

const n = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Soma dias a uma data ISO (UTC, evita fuso). */
export function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const t = Date.UTC(y, (m || 1) - 1, d || 1) + days * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

/** Última ordem (mais recente) do mesmo veículo e tipo. */
function latestOrder(orders: OrderLike[], vehicleId: string | null | undefined, type: string): OrderLike | null {
  let best: OrderLike | null = null;
  for (const o of orders) {
    if (o.type !== type) continue;
    if ((o.vehicleId ?? null) !== (vehicleId ?? null)) continue;
    if (!best || o.date > best.date) best = o;
  }
  return best;
}

export type MaintOpts = { kmSoon?: number; daysSoon?: number };

export function maintenanceStatus(
  plan: PlanLike,
  orders: OrderLike[],
  currentKm: number | null,
  todayISO: string,
  opts: MaintOpts = {},
): MaintenanceResult {
  const kmSoon = opts.kmSoon ?? 1000;
  const daysSoon = opts.daysSoon ?? 15;
  const intKm = n(plan.intervalKm);
  const intDays = n(plan.intervalDays);

  const last = latestOrder(orders, plan.vehicleId, plan.type);
  const base: Omit<MaintenanceResult, 'status'> = {
    plan, kmRemaining: null, daysRemaining: null, nextKm: null, nextDate: null,
    lastDate: last?.date ?? null, lastKm: n(last?.odometerKm),
  };

  if (!last) return { ...base, status: 'sem-registro' };

  const lastKm = n(last.odometerKm);
  if (intKm && intKm > 0 && lastKm != null && currentKm != null) {
    base.nextKm = lastKm + intKm;
    base.kmRemaining = base.nextKm - currentKm;
  }
  if (intDays && intDays > 0) {
    base.nextDate = addDaysISO(last.date, intDays);
    base.daysRemaining = daysUntilDue(base.nextDate, todayISO);
  }

  const parts = [base.kmRemaining, base.daysRemaining].filter((x): x is number => x != null);
  if (parts.length === 0) return { ...base, status: 'em-dia' };

  const overdue = parts.some((x) => x <= 0);
  const soon = (base.kmRemaining != null && base.kmRemaining <= kmSoon) ||
    (base.daysRemaining != null && base.daysRemaining <= daysSoon);

  return { ...base, status: overdue ? 'vencido' : soon ? 'proximo' : 'em-dia' };
}

const RANK: Record<MaintStatus, number> = { vencido: 0, proximo: 1, 'sem-registro': 2, 'em-dia': 3 };

/** Menor "folga" normalizada (km vira dias por um fator grosseiro) para ordenar urgência. */
function slack(r: MaintenanceResult): number {
  const vals: number[] = [];
  if (r.daysRemaining != null) vals.push(r.daysRemaining);
  if (r.kmRemaining != null) vals.push(r.kmRemaining / 100); // ~100 km/dia como referência
  return vals.length ? Math.min(...vals) : Number.POSITIVE_INFINITY;
}

/**
 * Avalia todos os planos (ativos) e ordena por urgência: vencidos primeiro,
 * depois próximos, e dentro de cada grupo o de menor folga na frente.
 * `vehicleKm` mapeia vehicleId -> hodômetro atual.
 */
export function fleetMaintenance(
  plans: PlanLike[],
  orders: OrderLike[],
  vehicleKm: Record<string, number | null>,
  todayISO: string,
  opts: MaintOpts = {},
): MaintenanceResult[] {
  return plans
    .filter((p) => p.active !== false)
    .map((p) => maintenanceStatus(p, orders, (p.vehicleId ? vehicleKm[p.vehicleId] : null) ?? null, todayISO, opts))
    .sort((a, b) => RANK[a.status] - RANK[b.status] || slack(a) - slack(b));
}

const LABELS: Record<string, string> = {
  oleo: 'Troca de óleo', pneu: 'Pneus', revisao: 'Revisão', freio: 'Freios',
  filtro: 'Filtros', correia: 'Correia', outro: 'Outro',
};
export const maintenanceLabel = (type: string, label?: string | null) =>
  (label && label.trim()) || LABELS[type] || type;

export const MAINT_TYPES = Object.keys(LABELS);

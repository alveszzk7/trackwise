/**
 * Métricas financeiras da operação — funções PURAS (testáveis, sem I/O).
 *
 * São elas que respondem as duas perguntas que o transportador realmente faz:
 *   1. "Essa viagem deu quanto?"  -> tripMargin()
 *   2. "Quanto custa meu km?"     -> fleetCostPerKm() / avgFuelCostPerKm()
 */

/** Forma mínima de uma viagem (compatível com o retorno do Data Connect). */
export type TripLike = {
  distanceKm: number;
  freightValue: number;
  tollCost?: number | null;
  otherCost?: number | null;
  /** Abastecimentos vinculados a esta viagem (custo real de diesel). */
  fuelEntries_on_trip?: { totalCost: number; liters: number }[] | null;
};

/** Forma mínima de um abastecimento. */
export type FuelLike = {
  liters: number;
  totalCost: number;
  odometerKm?: number | null;
};

/** De onde veio o custo de combustível da viagem (transparência para o usuário). */
export type FuelSource = 'real' | 'estimado' | 'sem-dados';

export type TripMargin = {
  revenue: number;
  fuelCost: number;
  tollCost: number;
  otherCost: number;
  totalCost: number;
  margin: number;
  /** Margem em % da receita (0..100). 0 quando não há receita. */
  marginPct: number;
  costPerKm: number;
  revenuePerKm: number;
  fuelSource: FuelSource;
};

const n = (v: number | null | undefined): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const div = (a: number, b: number): number => (b > 0 ? a / b : 0);

/**
 * Custo médio de combustível por km, apurado pelo método tanque-a-tanque:
 * usa a diferença de hodômetro entre abastecimentos consecutivos do mesmo veículo.
 * Retorna 0 quando não há dados suficientes (ao invés de chutar).
 */
export function avgFuelCostPerKm(fuels: FuelLike[]): number {
  const withOdo = fuels
    .filter((f) => n(f.odometerKm) > 0)
    .sort((a, b) => n(a.odometerKm) - n(b.odometerKm));
  if (withOdo.length < 2) return 0;

  let km = 0;
  let cost = 0;
  for (let i = 1; i < withOdo.length; i++) {
    const delta = n(withOdo[i].odometerKm) - n(withOdo[i - 1].odometerKm);
    if (delta <= 0) continue; // hodômetro inconsistente: ignora o par
    km += delta;
    cost += n(withOdo[i].totalCost);
  }
  return div(cost, km);
}

/**
 * Consumo médio em km/l (tanque-a-tanque). Retorna 0 sem dados suficientes.
 */
export function kmPerLiter(fuels: FuelLike[]): number {
  const withOdo = fuels
    .filter((f) => n(f.odometerKm) > 0)
    .sort((a, b) => n(a.odometerKm) - n(b.odometerKm));
  if (withOdo.length < 2) return 0;

  let km = 0;
  let liters = 0;
  for (let i = 1; i < withOdo.length; i++) {
    const delta = n(withOdo[i].odometerKm) - n(withOdo[i - 1].odometerKm);
    if (delta <= 0) continue;
    km += delta;
    liters += n(withOdo[i].liters);
  }
  return div(km, liters);
}

/**
 * Margem de uma viagem. O diesel entra pelo valor REAL quando há abastecimento
 * vinculado; senão é estimado por `fuelCostPerKmFallback` (e marcado como tal),
 * para o usuário nunca confundir número apurado com número estimado.
 */
export function tripMargin(trip: TripLike, fuelCostPerKmFallback = 0): TripMargin {
  const revenue = n(trip.freightValue);
  const km = n(trip.distanceKm);
  const toll = n(trip.tollCost);
  const other = n(trip.otherCost);

  const linked = trip.fuelEntries_on_trip ?? [];
  let fuelCost: number;
  let fuelSource: FuelSource;

  if (linked.length > 0) {
    fuelCost = linked.reduce((acc, f) => acc + n(f.totalCost), 0);
    fuelSource = 'real';
  } else if (fuelCostPerKmFallback > 0 && km > 0) {
    fuelCost = km * fuelCostPerKmFallback;
    fuelSource = 'estimado';
  } else {
    fuelCost = 0;
    fuelSource = 'sem-dados';
  }

  const totalCost = fuelCost + toll + other;
  const margin = revenue - totalCost;

  return {
    revenue,
    fuelCost,
    tollCost: toll,
    otherCost: other,
    totalCost,
    margin,
    marginPct: revenue > 0 ? (margin / revenue) * 100 : 0,
    costPerKm: div(totalCost, km),
    revenuePerKm: div(revenue, km),
    fuelSource,
  };
}

/** Custo por km do conjunto de viagens (soma dos custos / soma dos km). */
export function fleetCostPerKm(trips: TripLike[], fuelCostPerKmFallback = 0): number {
  let cost = 0;
  let km = 0;
  for (const t of trips) {
    cost += tripMargin(t, fuelCostPerKmFallback).totalCost;
    km += n(t.distanceKm);
  }
  return div(cost, km);
}

// ---------------------------------------------------------------------------
// Contas a pagar / a receber
// ---------------------------------------------------------------------------

export type PayableLike = {
  kind: string; // 'pagar' | 'receber'
  amount: number;
  /** ISO YYYY-MM-DD (comparação lexicográfica é segura nesse formato). */
  dueDate: string;
  paidAt?: string | null;
};

export type PayableStatus = 'pago' | 'vencida' | 'vence-hoje' | 'a-vencer';

/**
 * Dias até o vencimento. Negativo = já venceu; 0 = vence hoje.
 * Usa UTC nas duas pontas para não sofrer com fuso/horário de verão.
 */
export function daysUntilDue(dueDate: string, todayISO: string): number {
  const hoje = Date.parse(`${todayISO}T00:00:00Z`);
  const venc = Date.parse(`${dueDate}T00:00:00Z`);
  if (Number.isNaN(hoje) || Number.isNaN(venc)) return 0;
  return Math.round((venc - hoje) / 86_400_000);
}

/** `todayISO` é parâmetro (e não Date.now()) para a função ser determinística. */
export function payableStatus(p: PayableLike, todayISO: string): PayableStatus {
  if (p.paidAt) return 'pago';
  if (p.dueDate < todayISO) return 'vencida';
  if (p.dueDate === todayISO) return 'vence-hoje';
  return 'a-vencer';
}

/**
 * Consolida o que está em aberto, vencido e o saldo previsto.
 * `leadDays` define a janela de "vence em breve" (alerta antecipado).
 */
export function payablesSummary(list: PayableLike[], todayISO: string, leadDays = 7) {
  let open = 0;
  let toPay = 0;
  let toReceive = 0;
  let overdue = 0;
  let overdueCount = 0;
  let dueSoon = 0;
  let dueSoonCount = 0;

  for (const p of list) {
    const st = payableStatus(p, todayISO);
    if (st === 'pago') continue;
    open++;
    const amt = n(p.amount);
    if (p.kind === 'receber') toReceive += amt;
    else toPay += amt;

    if (st === 'vencida') {
      overdue += amt;
      overdueCount++;
    } else {
      // vence hoje ou dentro da janela de aviso
      const d = daysUntilDue(p.dueDate, todayISO);
      if (d >= 0 && d <= leadDays) {
        dueSoon += amt;
        dueSoonCount++;
      }
    }
  }

  return {
    open,
    toPay,
    toReceive,
    net: toReceive - toPay,
    overdue,
    overdueCount,
    dueSoon,
    dueSoonCount,
  };
}

/** Totais consolidados de um conjunto de viagens. */
export function tripsSummary(trips: TripLike[], fuelCostPerKmFallback = 0) {
  const margins = trips.map((t) => tripMargin(t, fuelCostPerKmFallback));
  const revenue = margins.reduce((a, m) => a + m.revenue, 0);
  const totalCost = margins.reduce((a, m) => a + m.totalCost, 0);
  const km = trips.reduce((a, t) => a + n(t.distanceKm), 0);
  const margin = revenue - totalCost;
  return {
    trips: trips.length,
    km,
    revenue,
    totalCost,
    margin,
    marginPct: revenue > 0 ? (margin / revenue) * 100 : 0,
    costPerKm: div(totalCost, km),
    revenuePerKm: div(revenue, km),
  };
}

import { tripMargin, type TripLike } from './fleetMetrics';

/**
 * Rentabilidade por veículo — quanto CADA caminhão lucra ou dá prejuízo.
 * Agrega as viagens por placa usando a mesma margem por frete (tripMargin),
 * então os números batem com a tela de Viagens.
 */

export type ProfitTrip = TripLike & { vehiclePlate?: string | null };

export type VehicleProfit = {
  plate: string;
  trips: number;
  km: number;
  revenue: number;
  fuelCost: number;
  tollCost: number;
  otherCost: number;
  totalCost: number;
  margin: number;
  marginPct: number;
  costPerKm: number;
  revenuePerKm: number;
  hasEstimatedFuel: boolean; // algum frete usou diesel estimado (não real)
};

const div = (a: number, b: number) => (b > 0 ? a / b : 0);
const km = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);

/** Consolida a rentabilidade de cada veículo e ordena do mais lucrativo ao pior. */
export function rankVehicleProfit(trips: ProfitTrip[]): VehicleProfit[] {
  const by = new Map<string, VehicleProfit>();

  for (const t of trips) {
    const plate = (t.vehiclePlate ?? '').trim();
    if (!plate) continue;
    const m = tripMargin(t);
    let v = by.get(plate);
    if (!v) {
      v = { plate, trips: 0, km: 0, revenue: 0, fuelCost: 0, tollCost: 0, otherCost: 0, totalCost: 0, margin: 0, marginPct: 0, costPerKm: 0, revenuePerKm: 0, hasEstimatedFuel: false };
      by.set(plate, v);
    }
    v.trips += 1;
    v.km += km(t.distanceKm);
    v.revenue += m.revenue;
    v.fuelCost += m.fuelCost;
    v.tollCost += m.tollCost;
    v.otherCost += m.otherCost;
    v.totalCost += m.totalCost;
    v.margin += m.margin;
    if (m.fuelSource === 'estimado') v.hasEstimatedFuel = true;
  }

  const out = [...by.values()].map((v) => ({
    ...v,
    marginPct: v.revenue > 0 ? (v.margin / v.revenue) * 100 : 0,
    costPerKm: div(v.totalCost, v.km),
    revenuePerKm: div(v.revenue, v.km),
  }));

  // Mais lucrativo primeiro; empate por maior receita.
  return out.sort((a, b) => b.margin - a.margin || b.revenue - a.revenue);
}

/** Totais da frota (para o cabeçalho). */
export function fleetProfitTotals(list: VehicleProfit[]) {
  const revenue = list.reduce((s, v) => s + v.revenue, 0);
  const totalCost = list.reduce((s, v) => s + v.totalCost, 0);
  const margin = revenue - totalCost;
  return {
    vehicles: list.length,
    revenue,
    totalCost,
    margin,
    marginPct: revenue > 0 ? (margin / revenue) * 100 : 0,
    profitable: list.filter((v) => v.margin > 0).length,
    unprofitable: list.filter((v) => v.margin < 0).length,
  };
}

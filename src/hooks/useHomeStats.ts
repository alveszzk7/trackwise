import { useEffect, useState } from 'react';
import { dbEnabled, dbListFinanceEntries, dbListTrips, dbListVehicles } from '@/services/db';
import { rankVehicleProfit, type ProfitTrip } from '@/services/vehicleProfit';

export type CostlyVehicle = { plate: string; model: string; costPerKm: number; totalCost: number; km: number; margin: number };

export type HomeStats = {
  loading: boolean;
  hasFinance: boolean;
  revenue: number;
  expense: number;
  hasFleet: boolean;
  kmMonth: number;
  tripsMonth: number;
  vehiclesActive: number;
  costly: CostlyVehicle[];
};

const EMPTY: HomeStats = { loading: true, hasFinance: false, revenue: 0, expense: 0, hasFleet: false, kmMonth: 0, tripsMonth: 0, vehiclesActive: 0, costly: [] };

/** Agregados reais para a home (com flags para o app cair no mock quando vazio). */
export function useHomeStats({ finance, fleet }: { finance: boolean; fleet: boolean }): HomeStats {
  const [state, setState] = useState<HomeStats>(EMPTY);

  useEffect(() => {
    if (!dbEnabled || (!finance && !fleet)) { setState({ ...EMPTY, loading: false }); return; }
    let alive = true;
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    (async () => {
      const next: HomeStats = { ...EMPTY, loading: false };
      try {
        if (finance) {
          const entries = await dbListFinanceEntries(500).catch(() => []);
          for (const e of entries) {
            if (e.kind === 'receita') next.revenue += e.amount;
            else if (e.kind === 'despesa') next.expense += e.amount;
          }
          next.hasFinance = entries.length > 0;
        }
        if (fleet) {
          const [trips, vehicles] = await Promise.all([dbListTrips(300).catch(() => []), dbListVehicles().catch(() => [])]);
          // "Ativos" = rodando (status on), não a frota inteira.
          next.vehiclesActive = vehicles.filter((v) => v.status === 'on').length;
          const monthTrips = trips.filter((t) => (t.date ?? '').startsWith(ym));
          next.tripsMonth = monthTrips.length;
          next.kmMonth = monthTrips.reduce((s, t) => s + (t.distanceKm ?? 0), 0);
          const pt: ProfitTrip[] = trips.map((t) => ({
            vehiclePlate: t.vehicle?.plate ?? null, distanceKm: t.distanceKm, freightValue: t.freightValue,
            tollCost: t.tollCost, otherCost: t.otherCost, fuelEntries_on_trip: t.fuelEntries_on_trip,
          }));
          const modelByPlate = new Map(vehicles.map((v) => [v.plate, v.model]));
          next.costly = rankVehicleProfit(pt)
            .slice()
            .sort((a, b) => b.totalCost - a.totalCost)
            .slice(0, 3)
            .map((v) => ({ plate: v.plate, model: modelByPlate.get(v.plate) ?? '', costPerKm: v.costPerKm, totalCost: v.totalCost, km: v.km, margin: v.margin }));
          next.hasFleet = trips.length > 0 || vehicles.length > 0;
        }
      } catch {
        /* offline: mantém zeros/flags falsas -> app usa o mock */
      }
      if (alive) setState(next);
    })();

    return () => { alive = false; };
  }, [finance, fleet]);

  return state;
}

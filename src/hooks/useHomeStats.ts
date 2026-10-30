import { useEffect, useState } from 'react';
import { dbEnabled, dbListFinanceEntries, dbListPayables, dbListTrips, dbListVehiclePositions, dbListVehicles } from '@/services/db';
import { rankVehicleProfit, type ProfitTrip } from '@/services/vehicleProfit';
import { addDaysIso, fromDbEntry, fromDbPayable, isoDate, monthOf, type CashPayable, type CashTx } from '@/services/cash';
import { useEntries } from '@/context/EntriesContext';

export type CostlyVehicle = { plate: string; model: string; costPerKm: number; totalCost: number; km: number; margin: number };

/** Rastreamento ao vivo, calculado da última posição de cada veículo. */
export type TrackingStats = {
  total: number; // veículos da frota
  withDevice: number; // com rastreador vinculado ou que já mandaram posição
  online: number; // posição nos últimos ONLINE_MIN minutos
  moving: number; // online e acima de 5 km/h
  lastSeenAt: string | null; // posição mais recente da frota
};

export type HomeStats = {
  loading: boolean;
  /** Lançamentos e contas do banco (a Home soma a fila offline por cima). */
  txs: CashTx[];
  payables: CashPayable[];
  financeError: boolean;
  hasFleet: boolean;
  kmMonth: number;
  tripsMonth: number;
  vehiclesActive: number;
  vehiclesTotal: number;
  kmLast7: number[]; // km por dia, do mais antigo para hoje
  costly: CostlyVehicle[];
  tracking: TrackingStats | null; // null = sem permissão ou sem resposta
};

/** Minutos sem posição para considerar o rastreador offline. */
export const ONLINE_MIN = 15;

const EMPTY: HomeStats = {
  loading: true, txs: [], payables: [], financeError: false,
  hasFleet: false, kmMonth: 0, tripsMonth: 0, vehiclesActive: 0, vehiclesTotal: 0,
  kmLast7: [0, 0, 0, 0, 0, 0, 0], costly: [], tracking: null,
};

/**
 * Agregados REAIS para a home. Sem dado = zero/vazio (nunca número de exemplo).
 * Recarrega quando um lançamento sobe para o banco (dbRev).
 */
export function useHomeStats({ finance, fleet }: { finance: boolean; fleet: boolean }): HomeStats {
  const [state, setState] = useState<HomeStats>(EMPTY);
  const { dbRev } = useEntries();

  useEffect(() => {
    if (!dbEnabled || (!finance && !fleet)) { setState({ ...EMPTY, loading: false }); return; }
    let alive = true;
    const today = isoDate(new Date());
    const ym = monthOf(today);

    (async () => {
      const next: HomeStats = { ...EMPTY, loading: false };

      if (finance) {
        try {
          const [rows, ps] = await Promise.all([dbListFinanceEntries(2000), dbListPayables(500)]);
          next.txs = rows.map(fromDbEntry);
          next.payables = ps.map(fromDbPayable);
        } catch {
          next.financeError = true;
        }
      }

      if (fleet) {
        const [trips, vehicles, positions] = await Promise.all([
          dbListTrips(300).catch(() => []),
          dbListVehicles().catch(() => []),
          dbListVehiclePositions().catch(() => null),
        ]);
        next.vehiclesTotal = vehicles.length;
        // "Ativos" = rodando (status on), não a frota inteira.
        next.vehiclesActive = vehicles.filter((v) => v.status === 'on').length;

        const monthTrips = trips.filter((t) => (t.date ?? '').startsWith(ym));
        next.tripsMonth = monthTrips.length;
        next.kmMonth = monthTrips.reduce((s, t) => s + (t.distanceKm ?? 0), 0);

        const days = Array.from({ length: 7 }, (_, i) => addDaysIso(today, i - 6));
        next.kmLast7 = days.map((d) => trips.filter((t) => String(t.date).slice(0, 10) === d).reduce((s, t) => s + (t.distanceKm ?? 0), 0));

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

        if (positions) {
          const now = Date.now();
          const withDevice = new Set(vehicles.filter((v) => v.deviceId).map((v) => v.id));
          let online = 0, moving = 0, last: string | null = null;
          for (const p of positions) {
            if (!p.lastSeenAt) continue;
            withDevice.add(p.id);
            if (!last || p.lastSeenAt > last) last = p.lastSeenAt;
            const ageMin = (now - new Date(p.lastSeenAt).getTime()) / 60_000;
            if (ageMin <= ONLINE_MIN) {
              online += 1;
              if ((p.lastSpeedKmh ?? 0) > 5) moving += 1;
            }
          }
          next.tracking = { total: positions.length, withDevice: withDevice.size, online, moving, lastSeenAt: last };
        }
      }

      if (alive) setState(next);
    })();

    return () => { alive = false; };
  }, [finance, fleet, dbRev]);

  return state;
}

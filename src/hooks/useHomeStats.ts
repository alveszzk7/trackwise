import { useLiveInterval } from '@/hooks/useLiveRefresh';
import { useEffect, useState } from 'react';
import { dbEnabled, dbListFinanceEntries, dbListPayables, dbListTrips, dbListVehiclePositions, dbListVehicles } from '@/services/db';
import { rankVehicleProfit, type ProfitTrip } from '@/services/vehicleProfit';
import { addDaysIso, fromDbEntry, fromDbPayable, isoDate, monthOf, type CashPayable, type CashTx } from '@/services/cash';
import { useEntries } from '@/context/EntriesContext';
import { useAuth } from '@/context/AuthContext';
import { demoData } from '@/data/demo';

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

type FleetTrip = {
  date?: string | null; distanceKm?: number | null; freightValue?: number | null; tollCost?: number | null; otherCost?: number | null;
  vehicle?: { plate: string } | null; fuelEntries_on_trip?: ({ totalCost?: number | null; liters?: number | null } | null)[] | null;
};
type FleetVehicle = { id: string; plate: string; model: string; status: string; deviceId?: string | null };
type FleetPosition = { id: string; lastSeenAt?: string | null; lastSpeedKmh?: number | null };

/** Números da frota para a Home (função pura: dados reais e de demonstração passam por aqui). */
export function fleetStats(trips: FleetTrip[], vehicles: FleetVehicle[], positions: FleetPosition[] | null, today: string, now = Date.now()) {
  const ym = monthOf(today);
  const monthTrips = trips.filter((t) => String(t.date ?? '').startsWith(ym));
  const days = Array.from({ length: 7 }, (_, i) => addDaysIso(today, i - 6));
  const kmOn = (d: string) => trips.filter((t) => String(t.date).slice(0, 10) === d).reduce((s, t) => s + (t.distanceKm ?? 0), 0);

  const pt: ProfitTrip[] = trips.map((t) => ({
    vehiclePlate: t.vehicle?.plate ?? null, distanceKm: t.distanceKm ?? 0, freightValue: t.freightValue ?? 0,
    tollCost: t.tollCost ?? null, otherCost: t.otherCost ?? null,
    fuelEntries_on_trip: (t.fuelEntries_on_trip ?? []).map((f) => ({ totalCost: f?.totalCost ?? 0, liters: f?.liters ?? 0 })),
  }));
  const modelByPlate = new Map(vehicles.map((v) => [v.plate, v.model]));
  const costly = rankVehicleProfit(pt)
    .slice()
    .sort((a, b) => b.totalCost - a.totalCost)
    .slice(0, 3)
    .map((v) => ({ plate: v.plate, model: modelByPlate.get(v.plate) ?? '', costPerKm: v.costPerKm, totalCost: v.totalCost, km: v.km, margin: v.margin }));

  let tracking: TrackingStats | null = null;
  if (positions) {
    const withDevice = new Set(vehicles.filter((v) => v.deviceId).map((v) => v.id));
    let online = 0, moving = 0, last: string | null = null;
    for (const p of positions) {
      if (!p.lastSeenAt) continue;
      withDevice.add(p.id);
      if (!last || p.lastSeenAt > last) last = p.lastSeenAt;
      if ((now - new Date(p.lastSeenAt).getTime()) / 60_000 <= ONLINE_MIN) {
        online += 1;
        if ((p.lastSpeedKmh ?? 0) > 5) moving += 1;
      }
    }
    tracking = { total: positions.length, withDevice: withDevice.size, online, moving, lastSeenAt: last };
  }

  return {
    vehiclesTotal: vehicles.length,
    // "Ativos" = rodando (status on), não a frota inteira.
    vehiclesActive: vehicles.filter((v) => v.status === 'on').length,
    tripsMonth: monthTrips.length,
    kmMonth: monthTrips.reduce((s, t) => s + (t.distanceKm ?? 0), 0),
    kmLast7: days.map(kmOn),
    costly,
    hasFleet: trips.length > 0 || vehicles.length > 0,
    tracking,
  };
}

/**
 * Agregados REAIS para a home. Sem dado = zero/vazio (nunca número de exemplo).
 * No modo demonstração (logins de teste) usa a frota fictícia em memória.
 * Recarrega quando um lançamento sobe para o banco (dbRev).
 */
export function useHomeStats({ finance, fleet }: { finance: boolean; fleet: boolean }): HomeStats {
  const [state, setState] = useState<HomeStats>(EMPTY);
  const { dbRev } = useEntries();
  const { demoMode } = useAuth();
  // Tempo quase real: busca de novo a cada 15 s com o app aberto.
  const [tick, setTick] = useState(0);
  useLiveInterval(() => setTick((t) => t + 1), !demoMode);

  useEffect(() => {
    const today = isoDate(new Date());

    if (demoMode) {
      const d = demoData(today);
      setState({
        ...EMPTY,
        loading: false,
        txs: finance ? d.txs : [],
        payables: finance ? d.payables : [],
        ...(fleet ? fleetStats(d.trips, d.vehicles, d.positions, today) : {}),
      });
      return;
    }

    if (!dbEnabled || (!finance && !fleet)) { setState({ ...EMPTY, loading: false }); return; }
    let alive = true;

    (async () => {
      const next: HomeStats = { ...EMPTY, loading: false };

      if (finance) {
        try {
          const rows = await dbListFinanceEntries(2000);
          next.txs = rows.map(fromDbEntry);
        } catch {
          next.financeError = true;
        }
        try {
          const ps = await dbListPayables(500);
          next.payables = ps.map(fromDbPayable);
        } catch {
          // operador não tem permissão para ler contas a pagar — OK
        }
      }

      if (fleet) {
        const [trips, vehicles, positions] = await Promise.all([
          dbListTrips(300).catch(() => []),
          dbListVehicles().catch(() => []),
          dbListVehiclePositions().catch(() => null),
        ]);
        Object.assign(next, fleetStats(trips, vehicles, positions, today));
      }

      if (alive) setState(next);
    })();

    return () => { alive = false; };
  }, [finance, fleet, dbRev, demoMode, tick]);

  return state;
}

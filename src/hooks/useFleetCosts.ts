import { useLiveInterval } from '@/hooks/useLiveRefresh';
import { useEffect, useState } from 'react';
import { dbEnabled, dbListTrips, dbListFuelEntries } from '@/services/db';
import { avgFuelCostPerKm, fleetCostPerKm, kmPerLiter } from '@/services/fleetMetrics';

export type FleetCosts = {
  loading: boolean;
  /** Custo por km apurado das viagens (0 = ainda sem dados). */
  costPerKm: number;
  /** Consumo médio km/l, tanque a tanque (0 = dados insuficientes). */
  kmPerL: number;
  /** Custo de diesel por km, base para estimar viagens sem abastecimento. */
  fuelPerKm: number;
  trips: number;
};

const EMPTY: FleetCosts = { loading: false, costPerKm: 0, kmPerL: 0, fuelPerKm: 0, trips: 0 };

/**
 * Custos reais da operação, calculados a partir das viagens e abastecimentos
 * do banco. Substitui os números chumbados que existiam no mock.
 */
export function useFleetCosts(): FleetCosts {
  const [state, setState] = useState<FleetCosts>({ ...EMPTY, loading: true });
  const [tick, setTick] = useState(0);
  useLiveInterval(() => setTick((t) => t + 1));

  useEffect(() => {
    if (!dbEnabled) {
      setState(EMPTY);
      return;
    }
    let alive = true;
    (async () => {
      try {
        const [trips, fuels] = await Promise.all([dbListTrips(200), dbListFuelEntries(300)]);
        if (!alive) return;
        const fuelPerKm = avgFuelCostPerKm(fuels);
        setState({
          loading: false,
          costPerKm: fleetCostPerKm(trips, fuelPerKm),
          kmPerL: kmPerLiter(fuels),
          fuelPerKm,
          trips: trips.length,
        });
      } catch {
        if (alive) setState(EMPTY); // offline/sem sessão: não inventa número
      }
    })();
    return () => {
      alive = false;
    };
  }, [tick]);

  return state;
}

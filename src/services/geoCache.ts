import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LatLng } from './activeTrip';

/**
 * Coordenadas de cidades ("Curitiba, PR") pelo geocodificador do celular, com
 * cache no aparelho: cada cidade é buscada uma vez só (o mapa do histórico abre
 * na hora da segunda vez em diante e funciona sem internet).
 */
const KEY = '@trackwise/geoCities';
let mem: Record<string, LatLng | null> | null = null;

async function cache(): Promise<Record<string, LatLng | null>> {
  if (mem) return mem;
  try { mem = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}'); } catch { mem = {}; }
  return mem!;
}

/** Busca várias cidades (no máximo `max` novas por vez, em sequência). */
export async function geocodeCities(labels: string[], max = 40): Promise<Record<string, LatLng>> {
  const c = await cache();
  const out: Record<string, LatLng> = {};
  let fetched = 0;
  let Location: typeof import('expo-location') | null = null;
  for (const label of labels) {
    if (label in c) { const v = c[label]; if (v) out[label] = v; continue; }
    if (fetched >= max) continue;
    fetched += 1;
    try {
      Location ??= await import('expo-location');
      const [r] = await Location.geocodeAsync(`${label}, Brasil`);
      c[label] = r ? { lat: r.latitude, lng: r.longitude } : null;
      if (r) out[label] = c[label]!;
    } catch {
      // sem internet: não grava "não achou", tenta de novo na próxima vez
    }
  }
  if (fetched) AsyncStorage.setItem(KEY, JSON.stringify(c)).catch(() => {});
  return out;
}

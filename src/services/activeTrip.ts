import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Viagem em andamento do motorista. Fica no aparelho (por pessoa) para não se
 * perder se o app fechar no meio da estrada; vira um registro de viagem no
 * banco só quando o motorista toca em "Encerrar viagem".
 */
export type LatLng = { lat: number; lng: number };

export type ActiveTrip = {
  owner: string; // "empresa:email" — a viagem é de quem a iniciou
  vehicleId: string | null;
  plate: string | null;
  origin: string; // "Campinas, SP"
  destination: string;
  startedAt: number; // ms
  kmStart: number | null; // km do painel no início (opcional)
  gpsKm: number; // distância somada pelo GPS durante a viagem
  originAt?: LatLng | null;
  destAt?: LatLng | null;
  /** Endereço digitado (rua, nº, bairro) — opcional, além da cidade. */
  originAddr?: string | null;
  destAddr?: string | null;
  /** true quando a saída é a posição real do GPS (não o centro da cidade). */
  originIsGps?: boolean;
};

/** "Rua X, 100 · Varginha, MG" (ou só a cidade). */
export function placeLabel(city: string, addr?: string | null): string {
  return addr && addr.trim() ? `${addr.trim()} · ${city}` : city;
}

// Endereços usados recentemente (para tocar em vez de digitar de novo).
const ADDR_KEY = '@trackwise/recentAddresses';

export async function loadRecentAddresses(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(ADDR_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

export async function pushRecentAddress(addr?: string | null): Promise<void> {
  const a = (addr || '').trim();
  if (a.length < 4) return;
  const cur = await loadRecentAddresses();
  const next = [a, ...cur.filter((x) => x.toLowerCase() !== a.toLowerCase())].slice(0, 8);
  try { await AsyncStorage.setItem(ADDR_KEY, JSON.stringify(next)); } catch { /* ignore */ }
}

const KEY = '@trackwise/activeTrip';

export async function loadActiveTrip(owner: string): Promise<ActiveTrip | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const t = raw ? (JSON.parse(raw) as ActiveTrip) : null;
    return t && t.owner === owner ? t : null;
  } catch {
    return null;
  }
}

export async function saveActiveTrip(t: ActiveTrip): Promise<void> {
  try { await AsyncStorage.setItem(KEY, JSON.stringify(t)); } catch { /* segue em memória */ }
}

export async function clearActiveTrip(): Promise<void> {
  try { await AsyncStorage.removeItem(KEY); } catch { /* ignore */ }
}

/** Distância em km entre dois pontos (fórmula de haversine). */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Soma um trecho de GPS à distância da viagem. Ignora "pulos" (leitura ruim do
 * GPS, túnel) acima de `maxJumpKm` e tremidas parado abaixo de 30 m.
 */
export function addLeg(totalKm: number, prev: LatLng | null, next: LatLng, maxJumpKm = 5): number {
  if (!prev) return totalKm;
  const d = haversineKm(prev, next);
  if (d < 0.03 || d > maxJumpKm) return totalKm;
  return totalKm + d;
}

/** Waze: navega até as coordenadas (se houver) ou até o nome da cidade. */
export function wazeUrl(destination: string, at?: LatLng | null): string {
  return at
    ? `https://waze.com/ul?ll=${at.lat.toFixed(6)},${at.lng.toFixed(6)}&navigate=yes`
    : `https://waze.com/ul?q=${encodeURIComponent(`${destination}, Brasil`)}&navigate=yes`;
}

/** Google Maps: rota de carro da posição atual até o destino. */
export function googleMapsUrl(destination: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${destination}, Brasil`)}&travelmode=driving`;
}

/** "2 h 15 min", "45 min". */
export function formatElapsed(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60_000));
  const h = Math.floor(min / 60);
  return h > 0 ? `${h} h ${String(min % 60).padStart(2, '0')} min` : `${min} min`;
}

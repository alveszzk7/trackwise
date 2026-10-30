/**
 * Navegação dentro do app (funções puras): rota pela estrada, posição do
 * caminhão na rota, km que faltam, próxima manobra em português, saída da
 * rota e horário de chegada. A rota vem do serviço de rotas (services/routing).
 */
// Caminho relativo (não "@/") para rodar também nos testes do Jest.
import { haversineKm, type LatLng } from './activeTrip';

export type Maneuver = {
  type: string; // depart | turn | continue | roundabout | arrive | ...
  modifier?: string; // left | right | slight left | straight | uturn | ...
  exit?: number; // saída da rotatória
};

export type RouteStep = {
  at: LatLng; // onde acontece a manobra
  road: string; // "BR-116 · Rodovia Régis Bittencourt"
  maneuver: Maneuver;
  alongKm: number; // posição da manobra ao longo da rota
};

export type Route = {
  points: LatLng[];
  cum: number[]; // km acumulado até cada ponto
  distanceKm: number;
  durationMin: number; // já ajustado para caminhão
  steps: RouteStep[];
};

/** Caminhão anda mais devagar que carro: o tempo do serviço (de carro) × 1,2. */
export const TRUCK_TIME_FACTOR = 1.2;

/** Decodifica o formato "polyline" (precisão 5 ou 6). */
export function decodePolyline(str: string, precision = 6): LatLng[] {
  const factor = 10 ** precision;
  const out: LatLng[] = [];
  let i = 0, lat = 0, lng = 0;
  while (i < str.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, b: number;
      do { b = str.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
      const d = result & 1 ? ~(result >> 1) : result >> 1;
      if (which === 0) lat += d; else lng += d;
    }
    out.push({ lat: lat / factor, lng: lng / factor });
  }
  return out;
}

function cumulative(points: LatLng[]): number[] {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + haversineKm(points[i - 1], points[i]));
  return cum;
}

/** Nome da via para mostrar: sigla da rodovia primeiro ("BR-116"), depois o nome. */
export function roadLabel(name?: string, ref?: string): string {
  const r = (ref ?? '').split(';')[0].trim();
  const n = (name ?? '').trim();
  if (r && n && !n.includes(r)) return `${r} · ${n}`;
  return r || n;
}

/** Monta a rota a partir da resposta do OSRM (route/v1, geometries=polyline6, steps=true). */
export function routeFromOsrm(json: any): Route | null {
  const r = json?.routes?.[0];
  if (!r?.geometry) return null;
  const points = decodePolyline(r.geometry, 6);
  if (points.length < 2) return null;
  const cum = cumulative(points);
  const rawSteps: any[] = (r.legs ?? []).flatMap((l: any) => l.steps ?? []);
  let hint = 0;
  const steps: RouteStep[] = rawSteps.map((s) => {
    const [lng, lat] = s.maneuver?.location ?? [points[0].lng, points[0].lat];
    const at = { lat, lng };
    // A manobra fica na própria rota: procura o ponto mais perto, sempre para a frente.
    let best = hint, bestD = Infinity;
    for (let i = hint; i < Math.min(points.length, hint + 4000); i++) {
      const d = haversineKm(points[i], at);
      if (d < bestD) { bestD = d; best = i; }
      if (d < 0.005) break;
    }
    hint = best;
    return { at, road: roadLabel(s.name, s.ref), maneuver: { type: s.maneuver?.type ?? 'continue', modifier: s.maneuver?.modifier, exit: s.maneuver?.exit }, alongKm: cum[best] };
  });
  return { points, cum, distanceKm: r.distance / 1000, durationMin: (r.duration / 60) * TRUCK_TIME_FACTOR, steps };
}

/** Projeção do ponto `p` na rota: km percorridos ao longo dela e distância da rota (m). */
export function projectOnRoute(route: Route, p: LatLng, hintIdx = 0): { alongKm: number; offM: number; idx: number } {
  const { points, cum } = route;
  const scan = (from: number, to: number) => {
    let best = { alongKm: 0, offM: Infinity, idx: 0 };
    const kx = 111.32 * Math.cos((p.lat * Math.PI) / 180); // km por grau de longitude aqui
    const ky = 110.57;
    for (let i = Math.max(0, from); i < Math.min(points.length - 1, to); i++) {
      const a = points[i], b = points[i + 1];
      const ax = (a.lng - p.lng) * kx, ay = (a.lat - p.lat) * ky;
      const bx = (b.lng - p.lng) * kx, by = (b.lat - p.lat) * ky;
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
      const cx = ax + t * dx, cy = ay + t * dy;
      const off = Math.sqrt(cx * cx + cy * cy) * 1000;
      if (off < best.offM) best = { alongKm: cum[i] + t * (cum[i + 1] - cum[i]), offM: off, idx: i };
    }
    return best;
  };
  // Primeiro perto de onde estava (rápido); se não achar, varre a rota toda.
  const near = scan(hintIdx - 50, hintIdx + 600);
  return near.offM < 200 ? near : scan(0, points.length);
}

export type NavState = {
  alongKm: number;
  remainingKm: number;
  etaMin: number; // minutos até chegar
  offRoute: boolean;
  arrived: boolean;
  next: RouteStep | null;
  nextInKm: number | null;
  idx: number;
};

/** Distância (m) a partir da qual o caminhão é considerado fora da rota. */
export const OFF_ROUTE_M = 250;

export function navState(route: Route, p: LatLng, hintIdx = 0): NavState {
  const pr = projectOnRoute(route, p, hintIdx);
  const remainingKm = Math.max(0, route.distanceKm - pr.alongKm);
  const next = route.steps.find((s) => s.alongKm > pr.alongKm + 0.02 && s.maneuver.type !== 'depart') ?? null;
  return {
    alongKm: pr.alongKm,
    remainingKm,
    etaMin: route.distanceKm > 0 ? (remainingKm / route.distanceKm) * route.durationMin : 0,
    offRoute: pr.offM > OFF_ROUTE_M,
    arrived: remainingKm < 0.4 && pr.offM < OFF_ROUTE_M * 2,
    next,
    nextInKm: next ? Math.max(0, next.alongKm - pr.alongKm) : null,
    idx: pr.idx,
  };
}

const SIDE: Record<string, string> = {
  left: 'à esquerda', right: 'à direita', 'slight left': 'levemente à esquerda', 'slight right': 'levemente à direita',
  'sharp left': 'bem à esquerda', 'sharp right': 'bem à direita', straight: 'em frente', uturn: 'para o retorno',
};

/** Texto da manobra em português ("Vire à direita na BR-116"). */
export function maneuverText(step: RouteStep): string {
  const { type, modifier, exit } = step.maneuver;
  const side = modifier ? SIDE[modifier] ?? '' : '';
  const road = step.road ? ` na ${step.road}` : '';
  const to = step.road ? ` para ${step.road}` : '';
  if (modifier === 'uturn') return `Faça o retorno${road}`;
  switch (type) {
    case 'arrive': return 'Chegada ao destino';
    case 'depart': return `Siga${road}`;
    case 'turn': return `Vire ${side}${road}`.replace('Vire em frente', 'Siga em frente');
    case 'end of road': return `No fim da via, vire ${side}${road}`;
    case 'fork': return `Na bifurcação, mantenha-se ${side}${to}`;
    case 'on ramp': return `Pegue o acesso ${side}${to}`;
    case 'off ramp': return `Pegue a saída ${side}${to}`;
    case 'merge': return `Entre${road}`;
    case 'roundabout':
    case 'rotary': return exit ? `Na rotatória, pegue a ${exit}ª saída${to}` : `Entre na rotatória${to}`;
    case 'exit roundabout':
    case 'exit rotary': return `Saia da rotatória${to}`;
    default: return step.road ? `Continue na ${step.road}` : 'Continue em frente';
  }
}

/** Ângulo da seta da manobra (0 = em frente, 90 = direita, -90 = esquerda). */
export function maneuverAngle(step: RouteStep): number {
  const m = step.maneuver.modifier ?? 'straight';
  return ({ straight: 0, 'slight right': 45, right: 90, 'sharp right': 135, uturn: 180, 'slight left': -45, left: -90, 'sharp left': -135 } as Record<string, number>)[m] ?? 0;
}

/** "2,3 km", "450 m", "agora". */
export function formatDist(km: number): string {
  if (km < 0.05) return 'agora';
  if (km < 1) return `${Math.round((km * 1000) / 10) * 10} m`;
  return `${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km`;
}

/** Horário de chegada "16:40" a partir de agora + minutos. */
export function etaClock(etaMin: number, now = Date.now()): string {
  const d = new Date(now + etaMin * 60_000);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Direção (graus, 0 = norte) de a para b — usada quando o GPS não informa. */
export function bearing(a: LatLng, b: LatLng): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

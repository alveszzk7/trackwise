jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() }));
import {
  bearing, decodePolyline, etaClock, formatDist, maneuverAngle, maneuverText, navState, roadLabel, routeFromOsrm,
  TRUCK_TIME_FACTOR, type RouteStep,
} from '../navigation';

/** Codificador de polyline (só para montar a rota de teste). */
function encode(points: [number, number][], precision = 6): string {
  const f = 10 ** precision;
  let out = '', pLat = 0, pLng = 0;
  const enc = (v: number) => { let s = v < 0 ? ~(v << 1) : v << 1; let r = ''; while (s >= 0x20) { r += String.fromCharCode((0x20 | (s & 0x1f)) + 63); s >>= 5; } return r + String.fromCharCode(s + 63); };
  for (const [lat, lng] of points) {
    const la = Math.round(lat * f), ln = Math.round(lng * f);
    out += enc(la - pLat) + enc(ln - pLng);
    pLat = la; pLng = ln;
  }
  return out;
}

// Rota reta de ~111 km para o sul (lat -23 → -24), 101 pontos, virada no meio.
const pts: [number, number][] = Array.from({ length: 101 }, (_, i) => [-23 - i * 0.01, -46]);
const OSRM = {
  code: 'Ok',
  routes: [{
    distance: 111_000, duration: 3600, geometry: encode(pts),
    legs: [{ steps: [
      { name: 'Rua A', maneuver: { type: 'depart', modifier: 'straight', location: [-46, -23] } },
      { name: 'Rodovia Régis Bittencourt', ref: 'BR-116', maneuver: { type: 'turn', modifier: 'right', location: [-46, -23.5] } },
      { name: '', maneuver: { type: 'arrive', location: [-46, -24] } },
    ] }],
  }],
};

describe('decodePolyline', () => {
  it('decodifica o que foi codificado', () => {
    const d = decodePolyline(encode([[-23.5505, -46.6333], [-25.4284, -49.2733]]));
    expect(d[0].lat).toBeCloseTo(-23.5505, 5);
    expect(d[1].lng).toBeCloseTo(-49.2733, 5);
  });
});

describe('routeFromOsrm + navState', () => {
  const route = routeFromOsrm(OSRM)!;

  it('monta a rota com km acumulado e tempo ajustado para caminhão', () => {
    expect(route.points).toHaveLength(101);
    expect(route.cum[100]).toBeCloseTo(111, 0);
    expect(route.durationMin).toBeCloseTo(60 * TRUCK_TIME_FACTOR);
    expect(route.steps[1].alongKm).toBeCloseTo(55.5, 0);
  });

  it('no começo: faltam ~111 km e a próxima manobra é a virada na BR-116', () => {
    const s = navState(route, { lat: -23.001, lng: -46 });
    expect(s.remainingKm).toBeCloseTo(111, 0);
    expect(s.offRoute).toBe(false);
    expect(s.next?.road).toBe('BR-116 · Rodovia Régis Bittencourt');
    expect(s.nextInKm).toBeCloseTo(55.5, 0);
  });

  it('depois da virada, a próxima é a chegada; ETA cai proporcional', () => {
    const s = navState(route, { lat: -23.8, lng: -46 });
    expect(s.next?.maneuver.type).toBe('arrive');
    expect(s.remainingKm).toBeCloseTo(22.2, 0);
    expect(s.etaMin).toBeCloseTo(72 * (22.2 / 111), 0);
  });

  it('detecta saída da rota (1 km para o lado)', () => {
    expect(navState(route, { lat: -23.5, lng: -45.99 }).offRoute).toBe(true);
  });

  it('detecta a chegada', () => {
    expect(navState(route, { lat: -23.999, lng: -46 }).arrived).toBe(true);
  });
});

describe('textos da navegação', () => {
  const step = (type: string, modifier?: string, road = 'BR-116', exit?: number): RouteStep =>
    ({ at: { lat: 0, lng: 0 }, road, alongKm: 0, maneuver: { type, modifier, exit } });

  it('manobras em português', () => {
    expect(maneuverText(step('turn', 'right'))).toBe('Vire à direita na BR-116');
    expect(maneuverText(step('turn', 'straight'))).toBe('Siga em frente na BR-116');
    expect(maneuverText(step('roundabout', 'right', 'SP-330', 2))).toBe('Na rotatória, pegue a 2ª saída para SP-330');
    expect(maneuverText(step('off ramp', 'slight right'))).toBe('Pegue a saída levemente à direita para BR-116');
    expect(maneuverText(step('continue', 'uturn'))).toBe('Faça o retorno na BR-116');
    expect(maneuverText(step('arrive'))).toBe('Chegada ao destino');
    expect(maneuverAngle(step('turn', 'left'))).toBe(-90);
  });

  it('sigla da rodovia primeiro', () => {
    expect(roadLabel('Rodovia Régis Bittencourt', 'BR-116;SP-230')).toBe('BR-116 · Rodovia Régis Bittencourt');
    expect(roadLabel('Rua X', '')).toBe('Rua X');
  });

  it('distâncias, horário e direção', () => {
    expect(formatDist(2.34)).toBe('2,3 km');
    expect(formatDist(0.456)).toBe('460 m');
    expect(formatDist(0.01)).toBe('agora');
    expect(formatDist(123.4)).toBe('123 km');
    expect(etaClock(90, new Date(2026, 9, 30, 15, 10).getTime())).toBe('16:40');
    expect(Math.round(bearing({ lat: 0, lng: 0 }, { lat: 1, lng: 0 }))).toBe(0);
    expect(Math.round(bearing({ lat: 0, lng: 0 }, { lat: 0, lng: 1 }))).toBe(90);
  });
});

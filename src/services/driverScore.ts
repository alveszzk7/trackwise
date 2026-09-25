import { tripMargin, type TripLike } from './fleetMetrics';

/**
 * Avaliação de motoristas por REGRAS (determinística e explicável).
 *
 * Princípio: a NOTA é conta, não "chute" de IA. Cada fator vira um subscore
 * 0–100 com uma explicação; a nota final é a média ponderada só dos fatores
 * que têm dado (quem não tem telemetria não é punido por isso).
 *
 * Fatores calculáveis HOJE (viagens + abastecimento):
 *   - economia .... km/l do motorista vs. a mediana da frota
 *   - rota ........ desvio de km na mesma origem→destino (caminho mais longo)
 *   - margem ...... margem % média dos fretes do motorista vs. a frota
 * Fatores que entram quando houver TELEMETRIA (rastreador/celular):
 *   - conducao .... excesso de velocidade, freada/aceleração brusca, agilidade
 * Ficam marcados como "aguardando telemetria" até o dado chegar.
 */

export type ScoreTrip = {
  driver?: string | null;
  origin?: string | null;
  destination?: string | null;
  distanceKm?: number | null;
  freightValue?: number | null;
  tollCost?: number | null;
  otherCost?: number | null;
  fuelEntries_on_trip?: ({ totalCost?: number | null; liters?: number | null } | null)[] | null;
};

/** Eventos agregados por motorista, vindos da telemetria (futuro). */
export type DriverTelemetry = {
  speeding?: number; // nº de excessos de velocidade
  harshBrake?: number; // freadas bruscas
  harshAccel?: number; // acelerações bruscas
  nightKm?: number; // km rodados à noite
  km?: number; // km cobertos pela telemetria (base dos "por 100 km")
};

export type Grade = 'excelente' | 'bom' | 'atencao' | 'critico';

export type ScoreFactor = {
  key: 'economia' | 'rota' | 'margem' | 'conducao';
  label: string;
  available: boolean;
  score: number; // 0–100 (0 quando indisponível)
  weight: number;
  detail: string;
};

export type DriverEvaluation = {
  driver: string;
  trips: number;
  km: number;
  score: number; // 0–100
  grade: Grade;
  factors: ScoreFactor[];
  flags: string[]; // destaques (bons e ruins) em texto curto
};

const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const laneKey = (o?: string | null, d?: string | null) =>
  `${(o ?? '').trim().toLowerCase()}→${(d ?? '').trim().toLowerCase()}`;

/** Coage a viagem para a forma que tripMargin espera (nulos viram 0). */
const asTripLike = (t: ScoreTrip): TripLike => ({
  distanceKm: n(t.distanceKm),
  freightValue: n(t.freightValue),
  tollCost: t.tollCost ?? null,
  otherCost: t.otherCost ?? null,
  fuelEntries_on_trip: (t.fuelEntries_on_trip ?? []).map((f) => ({ totalCost: n(f?.totalCost), liters: n(f?.liters) })),
});

const WEIGHTS: Record<ScoreFactor['key'], number> = {
  economia: 0.35,
  rota: 0.3,
  margem: 0.2,
  conducao: 0.15,
};

/** Litros e km de uma viagem (só conta se houver abastecimento vinculado). */
function litersKm(t: ScoreTrip): { liters: number; km: number } {
  const liters = (t.fuelEntries_on_trip ?? []).reduce((s, f) => s + n(f?.liters), 0);
  return { liters, km: n(t.distanceKm) };
}

/** Referências da frota, usadas como "régua" para comparar cada motorista. */
export function fleetBaselines(trips: ScoreTrip[]) {
  let km = 0, liters = 0, marginPctSum = 0, marginPctCount = 0;
  const lanes = new Map<string, number[]>();

  for (const t of trips) {
    const lk = litersKm(t);
    if (lk.liters > 0 && lk.km > 0) { km += lk.km; liters += lk.liters; }
    if (n(t.distanceKm) > 0) {
      const key = laneKey(t.origin, t.destination);
      (lanes.get(key) ?? lanes.set(key, []).get(key)!).push(n(t.distanceKm));
    }
    if (n(t.freightValue) > 0) {
      marginPctSum += tripMargin(asTripLike(t)).marginPct;
      marginPctCount += 1;
    }
  }

  const laneMedian = new Map<string, number>();
  for (const [k, v] of lanes) laneMedian.set(k, median(v));

  return {
    kmPerLiter: liters > 0 ? km / liters : 0,
    marginPct: marginPctCount ? marginPctSum / marginPctCount : 0,
    laneMedian,
  };
}

type Baselines = ReturnType<typeof fleetBaselines>;

function evaluateDriver(
  driver: string,
  trips: ScoreTrip[],
  base: Baselines,
  tele?: DriverTelemetry,
): DriverEvaluation {
  let km = 0, liters = 0;
  const marginPcts: number[] = [];
  const routeRatios: number[] = [];

  for (const t of trips) {
    const lk = litersKm(t);
    km += n(t.distanceKm);
    if (lk.liters > 0 && lk.km > 0) liters += lk.liters;
    if (n(t.freightValue) > 0) marginPcts.push(tripMargin(asTripLike(t)).marginPct);
    if (n(t.distanceKm) > 0) {
      const med = base.laneMedian.get(laneKey(t.origin, t.destination)) ?? 0;
      if (med > 0) routeRatios.push(n(t.distanceKm) / med);
    }
  }

  const factors: ScoreFactor[] = [];
  const flags: string[] = [];

  // 1) Economia de combustível (km/l) vs. frota.
  const kmPerL = liters > 0 ? km / liters : 0;
  if (kmPerL > 0 && base.kmPerLiter > 0) {
    const ratio = kmPerL / base.kmPerLiter;
    const score = clamp(50 + (ratio - 1) * 250);
    const pct = Math.round((ratio - 1) * 100);
    factors.push({
      key: 'economia', label: 'Economia de diesel', available: true, score, weight: WEIGHTS.economia,
      detail: `${kmPerL.toFixed(2)} km/l · ${pct >= 0 ? '+' : ''}${pct}% vs. frota`,
    });
    if (pct <= -10) flags.push(`Consumo ${Math.abs(pct)}% pior que a média da frota`);
    if (pct >= 10) flags.push(`Economia ${pct}% acima da média`);
  } else {
    factors.push({ key: 'economia', label: 'Economia de diesel', available: false, score: 0, weight: WEIGHTS.economia, detail: 'sem abastecimento vinculado' });
  }

  // 2) Eficiência de rota (desvio de km na mesma origem→destino).
  if (routeRatios.length) {
    const avg = mean(routeRatios);
    const score = clamp(100 - (avg - 1) * 400);
    const pct = Math.round((avg - 1) * 100);
    factors.push({
      key: 'rota', label: 'Eficiência de rota', available: true, score, weight: WEIGHTS.rota,
      detail: pct <= 0 ? 'dentro da rota esperada' : `${pct}% mais km que a mediana da rota`,
    });
    if (pct >= 12) flags.push(`Rodou ${pct}% a mais que o caminho usual`);
  } else {
    factors.push({ key: 'rota', label: 'Eficiência de rota', available: false, score: 0, weight: WEIGHTS.rota, detail: 'sem rota repetida para comparar' });
  }

  // 3) Margem dos fretes vs. frota.
  if (marginPcts.length) {
    const avg = mean(marginPcts);
    const diff = avg - base.marginPct;
    const score = clamp(60 + diff * 2);
    factors.push({
      key: 'margem', label: 'Margem dos fretes', available: true, score, weight: WEIGHTS.margem,
      detail: `${avg.toFixed(0)}% de margem · ${diff >= 0 ? '+' : ''}${diff.toFixed(0)} p.p. vs. frota`,
    });
  } else {
    factors.push({ key: 'margem', label: 'Margem dos fretes', available: false, score: 0, weight: WEIGHTS.margem, detail: 'sem dados de frete' });
  }

  // 4) Condução (telemetria) — só quando houver dados do rastreador/celular.
  if (tele && n(tele.km) > 0) {
    const per100 = (x: number) => (n(x) / n(tele.km)) * 100;
    const penalty = per100(tele.speeding ?? 0) * 12 + per100(tele.harshBrake ?? 0) * 6 + per100(tele.harshAccel ?? 0) * 4;
    const score = clamp(100 - penalty);
    factors.push({
      key: 'conducao', label: 'Condução (telemetria)', available: true, score, weight: WEIGHTS.conducao,
      detail: `${n(tele.speeding)} excessos · ${n(tele.harshBrake)} freadas bruscas`,
    });
    if (per100(tele.speeding ?? 0) >= 2) flags.push('Excesso de velocidade recorrente');
  } else {
    factors.push({ key: 'conducao', label: 'Condução (telemetria)', available: false, score: 0, weight: WEIGHTS.conducao, detail: 'aguardando telemetria' });
  }

  // Nota final: média ponderada só dos fatores disponíveis (renormaliza os pesos).
  const avail = factors.filter((f) => f.available);
  const totalW = avail.reduce((s, f) => s + f.weight, 0);
  const score = totalW > 0 ? Math.round(avail.reduce((s, f) => s + f.score * f.weight, 0) / totalW) : 0;

  return { driver, trips: trips.length, km, score, grade: gradeOf(score), factors, flags };
}

export function gradeOf(score: number): Grade {
  if (score >= 85) return 'excelente';
  if (score >= 70) return 'bom';
  if (score >= 50) return 'atencao';
  return 'critico';
}

/**
 * Avalia e ranqueia todos os motoristas a partir das viagens.
 * `telemetry` (opcional) é um mapa por nome do motorista, para quando houver
 * dados de rastreador. Sem ele, o fator de condução fica pendente.
 */
export function rankDrivers(
  trips: ScoreTrip[],
  telemetry?: Record<string, DriverTelemetry>,
): DriverEvaluation[] {
  const base = fleetBaselines(trips);
  const byDriver = new Map<string, ScoreTrip[]>();
  for (const t of trips) {
    const name = (t.driver ?? '').trim();
    if (!name) continue;
    (byDriver.get(name) ?? byDriver.set(name, []).get(name)!).push(t);
  }

  const out: DriverEvaluation[] = [];
  for (const [name, ts] of byDriver) {
    out.push(evaluateDriver(name, ts, base, telemetry?.[name]));
  }
  // Melhor nota primeiro; empate desempata por mais viagens.
  return out.sort((a, b) => b.score - a.score || b.trips - a.trips);
}

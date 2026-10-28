import { tripMargin, type TripLike } from './fleetMetrics';

/**
 * Avaliação de motoristas por REGRAS (determinística, explicável e justa).
 *
 * Princípios:
 *  - A NOTA é conta, não "chute" de IA. Cada regra vira uma subnota 0–100 com
 *    uma explicação; a nota final é a média ponderada SÓ das regras que têm
 *    dado — quem não tem telemetria/cadastro não é punido por isso (os pesos
 *    se renormalizam entre as regras disponíveis).
 *  - Eventos são contados POR 100 km, então quem roda mais não leva nota pior
 *    só por rodar mais.
 *  - A nota só "vale" (vira conceito firme) depois de MIN_TRIPS viagens; abaixo
 *    disso fica "em formação" para não rotular um motorista com pouca amostra.
 *
 * Pilares e pesos (modelo completo = 100%):
 *   🛡️ Segurança (telemetria) ............................. 35%
 *        velocidade 15 · freada 8 · aceleração 5 · noturno 4 · curva 3
 *   ⚖️ Conformidade ....................................... 20%
 *        jornada/descanso 12 · documentos em dia 8
 *   ⛽ Eficiência (viagens) ............................... 25%
 *        economia de diesel 15 · eficiência de rota 10
 *   🎯 Resultado .......................................... 20%
 *        pontualidade 12 · margem dos fretes 8
 *
 * Fontes de dado:
 *   - viagens + abastecimento .... economia, rota, margem (ativos hoje)
 *   - cadastro de Documentos ..... documentos em dia (ativo hoje)
 *   - rastreador / modo motorista. velocidade, freada, aceleração, curva,
 *                                  noturno, jornada (entram com telemetria)
 *   - prazo de entrega ........... pontualidade (entra quando o prazo existir)
 */

/** A nota só vira conceito firme a partir daqui; abaixo = "em formação". */
export const MIN_TRIPS = 5;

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

/** Eventos agregados por motorista, vindos da telemetria (rastreador/celular). */
export type DriverTelemetry = {
  km?: number; // km cobertos pela telemetria (base dos "por 100 km")
  speeding?: number; // nº de excessos de velocidade
  harshBrake?: number; // freadas bruscas
  harshAccel?: number; // acelerações bruscas
  harshCorner?: number; // curvas/força lateral agressiva (sensor opcional)
  nightKm?: number; // km rodados à noite (22h–5h)
  restViolations?: number; // violações de descanso no período (Lei 13.103/2015)
};

/** Situação dos documentos do motorista (CNH, exame toxicológico, ANTT…). */
export type DriverDocStatus = { expired: number; dueSoon: number; total: number };

export type Grade = 'excelente' | 'bom' | 'atencao' | 'critico';
export type Pillar = 'seguranca' | 'conformidade' | 'eficiencia' | 'resultado';

export type FactorKey =
  | 'velocidade' | 'freada' | 'aceleracao' | 'curva' | 'noturno'
  | 'jornada' | 'documentos'
  | 'economia' | 'rota'
  | 'pontualidade' | 'margem';

export type ScoreFactor = {
  key: FactorKey;
  pillar: Pillar;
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
  provisional: boolean; // true até completar MIN_TRIPS viagens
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

/** Peso de cada regra no modelo completo (soma = 1,00). */
export const WEIGHTS: Record<FactorKey, number> = {
  velocidade: 0.15,
  freada: 0.08,
  aceleracao: 0.05,
  curva: 0.03,
  noturno: 0.04,
  jornada: 0.12,
  documentos: 0.08,
  economia: 0.15,
  rota: 0.10,
  pontualidade: 0.12,
  margem: 0.08,
};

const PILLAR: Record<FactorKey, Pillar> = {
  velocidade: 'seguranca', freada: 'seguranca', aceleracao: 'seguranca', curva: 'seguranca', noturno: 'seguranca',
  jornada: 'conformidade', documentos: 'conformidade',
  economia: 'eficiencia', rota: 'eficiencia',
  pontualidade: 'resultado', margem: 'resultado',
};

export const PILLAR_LABEL: Record<Pillar, string> = {
  seguranca: 'Segurança',
  conformidade: 'Conformidade',
  eficiencia: 'Eficiência',
  resultado: 'Resultado',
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

/** Monta um fator padrão; `mk` preenche só o que varia. */
const factor = (key: FactorKey, label: string, mk: Partial<ScoreFactor>): ScoreFactor => ({
  key, label, pillar: PILLAR[key], weight: WEIGHTS[key], available: false, score: 0, detail: '', ...mk,
});

function evaluateDriver(
  driver: string,
  trips: ScoreTrip[],
  base: Baselines,
  tele?: DriverTelemetry,
  docs?: DriverDocStatus,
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

  // ── 🛡️ SEGURANÇA (telemetria) ─────────────────────────────────────────────
  // Cada regra só conta se o rastreador ENVIA aquele dado (campo != null) e há
  // km de base. Assim ninguém ganha nota "de graça" por um sensor que não existe.
  const hasTele = !!tele && n(tele.km) > 0;
  const per100 = (x?: number) => (hasTele ? (n(x) / n(tele!.km)) * 100 : 0);
  const waiting = 'aguardando rastreador';

  if (hasTele && tele!.speeding != null) {
    const sp = per100(tele!.speeding);
    factors.push(factor('velocidade', 'Excesso de velocidade', {
      available: true, score: clamp(100 - sp * 18), detail: `${n(tele!.speeding)} excessos · ${sp.toFixed(1)}/100 km`,
    }));
    if (sp >= 2) flags.push('Excesso de velocidade recorrente');
  } else {
    factors.push(factor('velocidade', 'Excesso de velocidade', { detail: waiting }));
  }

  if (hasTele && tele!.harshBrake != null) {
    const br = per100(tele!.harshBrake);
    factors.push(factor('freada', 'Freada brusca', {
      available: true, score: clamp(100 - br * 10), detail: `${n(tele!.harshBrake)} freadas · ${br.toFixed(1)}/100 km`,
    }));
    if (br >= 4) flags.push('Freadas bruscas acima do normal');
  } else {
    factors.push(factor('freada', 'Freada brusca', { detail: waiting }));
  }

  if (hasTele && tele!.harshAccel != null) {
    const ac = per100(tele!.harshAccel);
    factors.push(factor('aceleracao', 'Aceleração brusca', {
      available: true, score: clamp(100 - ac * 8), detail: `${n(tele!.harshAccel)} arrancadas · ${ac.toFixed(1)}/100 km`,
    }));
  } else {
    factors.push(factor('aceleracao', 'Aceleração brusca', { detail: waiting }));
  }

  if (hasTele && tele!.nightKm != null) {
    const nightPct = (n(tele!.nightKm) / n(tele!.km)) * 100;
    factors.push(factor('noturno', 'Direção noturna', {
      available: true, score: clamp(100 - Math.max(0, nightPct - 15) * 2.5),
      detail: `${nightPct.toFixed(0)}% dos km entre 22h e 5h`,
    }));
    if (nightPct >= 40) flags.push(`Muita direção noturna (${nightPct.toFixed(0)}%)`);
  } else {
    factors.push(factor('noturno', 'Direção noturna', { detail: waiting }));
  }

  // Curva/força lateral — sensor opcional (só alguns rastreadores enviam).
  if (hasTele && tele!.harshCorner != null) {
    const co = per100(tele!.harshCorner);
    factors.push(factor('curva', 'Curva agressiva', {
      available: true, score: clamp(100 - co * 8), detail: `${n(tele!.harshCorner)} curvas · ${co.toFixed(1)}/100 km`,
    }));
  } else {
    factors.push(factor('curva', 'Curva agressiva', { detail: 'sensor de força lateral indisponível' }));
  }

  // ── ⚖️ CONFORMIDADE ────────────────────────────────────────────────────────
  // Jornada e descanso (Lei 13.103/2015) — vem da telemetria/modo motorista.
  if (hasTele && tele!.restViolations != null) {
    const v = n(tele!.restViolations);
    factors.push(factor('jornada', 'Jornada e descanso', {
      available: true, score: clamp(100 - v * 15),
      detail: v === 0 ? 'descansos em dia' : `${v} violação(ões) de descanso`,
    }));
    if (v >= 1) flags.push('Violação de descanso obrigatório (Lei 13.103)');
  } else {
    factors.push(factor('jornada', 'Jornada e descanso', { detail: 'aguardando jornada do motorista' }));
  }

  // Documentos em dia (CNH, exame toxicológico, ANTT…) — do cadastro.
  if (docs && docs.total > 0) {
    const score = clamp(100 - docs.expired * 40 - docs.dueSoon * 10);
    const parts: string[] = [];
    if (docs.expired > 0) parts.push(`${docs.expired} vencido(s)`);
    if (docs.dueSoon > 0) parts.push(`${docs.dueSoon} a vencer`);
    factors.push(factor('documentos', 'Documentos em dia', {
      available: true, score, detail: parts.length ? parts.join(' · ') : 'todos em dia',
    }));
    if (docs.expired > 0) flags.push('Documento vencido (CNH/exame/ANTT)');
  } else {
    factors.push(factor('documentos', 'Documentos em dia', { detail: 'sem documentos cadastrados' }));
  }

  // ── ⛽ EFICIÊNCIA (viagens) ─────────────────────────────────────────────────
  const kmPerL = liters > 0 ? km / liters : 0;
  if (kmPerL > 0 && base.kmPerLiter > 0) {
    const ratio = kmPerL / base.kmPerLiter;
    const pct = Math.round((ratio - 1) * 100);
    factors.push(factor('economia', 'Economia de diesel', {
      available: true, score: clamp(50 + (ratio - 1) * 250),
      detail: `${kmPerL.toFixed(2)} km/l · ${pct >= 0 ? '+' : ''}${pct}% vs. frota`,
    }));
    if (pct <= -10) flags.push(`Consumo ${Math.abs(pct)}% pior que a média da frota`);
    if (pct >= 10) flags.push(`Economia ${pct}% acima da média`);
  } else {
    factors.push(factor('economia', 'Economia de diesel', { detail: 'sem abastecimento vinculado' }));
  }

  if (routeRatios.length) {
    const avg = mean(routeRatios);
    const pct = Math.round((avg - 1) * 100);
    factors.push(factor('rota', 'Eficiência de rota', {
      available: true, score: clamp(100 - (avg - 1) * 400),
      detail: pct <= 0 ? 'dentro da rota esperada' : `${pct}% mais km que a mediana da rota`,
    }));
    if (pct >= 12) flags.push(`Rodou ${pct}% a mais que o caminho usual`);
  } else {
    factors.push(factor('rota', 'Eficiência de rota', { detail: 'sem rota repetida para comparar' }));
  }

  // ── 🎯 RESULTADO ───────────────────────────────────────────────────────────
  // Pontualidade — entra quando a viagem tiver prazo de entrega para comparar.
  factors.push(factor('pontualidade', 'Pontualidade', { detail: 'em breve (precisa prazo de entrega)' }));

  if (marginPcts.length) {
    const avg = mean(marginPcts);
    const diff = avg - base.marginPct;
    factors.push(factor('margem', 'Margem dos fretes', {
      available: true, score: clamp(60 + diff * 2),
      detail: `${avg.toFixed(0)}% de margem · ${diff >= 0 ? '+' : ''}${diff.toFixed(0)} p.p. vs. frota`,
    }));
  } else {
    factors.push(factor('margem', 'Margem dos fretes', { detail: 'sem dados de frete' }));
  }

  // Nota final: média ponderada só dos fatores disponíveis (renormaliza os pesos).
  const avail = factors.filter((f) => f.available);
  const totalW = avail.reduce((s, f) => s + f.weight, 0);
  const score = totalW > 0 ? Math.round(avail.reduce((s, f) => s + f.score * f.weight, 0) / totalW) : 0;

  return {
    driver,
    trips: trips.length,
    km,
    score,
    grade: gradeOf(score),
    provisional: trips.length < MIN_TRIPS,
    factors,
    flags,
  };
}

export function gradeOf(score: number): Grade {
  if (score >= 85) return 'excelente';
  if (score >= 70) return 'bom';
  if (score >= 55) return 'atencao';
  return 'critico';
}

/**
 * Avalia e ranqueia todos os motoristas a partir das viagens.
 * `telemetry` e `documents` (opcionais) são mapas por NOME do motorista:
 *   - telemetry: eventos do rastreador (velocidade, freadas, jornada…);
 *   - documents: situação dos documentos (vencidos / a vencer).
 * O que não for fornecido vira regra "pendente" e não pesa na nota.
 */
export function rankDrivers(
  trips: ScoreTrip[],
  telemetry?: Record<string, DriverTelemetry>,
  documents?: Record<string, DriverDocStatus>,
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
    out.push(evaluateDriver(name, ts, base, telemetry?.[name], documents?.[name]));
  }
  // Nota firme na frente das provisórias; depois maior nota; empate = mais viagens.
  return out.sort((a, b) =>
    Number(a.provisional) - Number(b.provisional) || b.score - a.score || b.trips - a.trips);
}

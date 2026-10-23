/**
 * Controle de direção contínua do motorista (Lei 13.103/2015 — art. 67-C do CTB):
 *  - no máximo 5h30 dirigindo sem parar;
 *  - 30 min de descanso a cada 6h de condução, que podem ser fracionados.
 *
 * Regra aplicada aqui (conservadora):
 *  - só conta como descanso a pausa de pelo menos MIN_PAUSE_MS (15 min) — uma
 *    parada curta no trânsito não zera nada;
 *  - quando o descanso somado no ciclo chega a 30 min, o contador de direção
 *    contínua zera.
 *
 * Funções puras (sem React nem relógio global): recebem `now` em ms.
 */

const MIN = 60 * 1000;

export const DRIVE_LIMIT_MS = 5.5 * 60 * MIN; // 5h30
export const REST_REQUIRED_MS = 30 * MIN; // 30 min
export const MIN_PAUSE_MS = 15 * MIN; // pausa mínima que conta como descanso
/** Avisos antes do limite: 30 min, 15 min e no limite. */
export const WARN_OFFSETS_MS = [30 * MIN, 15 * MIN, 0];

export type DriveMode = 'off' | 'driving' | 'paused';

export type DriveState = {
  mode: DriveMode;
  /** Início do trecho de direção atual (quando mode = driving). */
  segmentStart: number | null;
  /** Direção acumulada no ciclo atual, antes do trecho em andamento. */
  drivenInCycleMs: number;
  /** Descanso válido acumulado no ciclo atual. */
  restInCycleMs: number;
  /** Início da pausa atual (quando mode = paused). */
  pauseStart: number | null;
  /** Total dirigido no dia (para a jornada). */
  todayDrivenMs: number;
  /** Dia (YYYY-MM-DD, local) a que todayDrivenMs se refere. */
  day: string;
};

export const dayKey = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const initialDriveState = (now: number): DriveState => ({
  mode: 'off', segmentStart: null, drivenInCycleMs: 0, restInCycleMs: 0, pauseStart: null, todayDrivenMs: 0, day: dayKey(now),
});

/** Zera o total do dia se virou o dia. */
function rollDay(s: DriveState, now: number): DriveState {
  const d = dayKey(now);
  return s.day === d ? s : { ...s, todayDrivenMs: 0, day: d };
}

/** Direção contínua no ciclo agora (inclui o trecho em andamento). */
export function continuousMs(s: DriveState, now: number): number {
  const running = s.mode === 'driving' && s.segmentStart != null ? Math.max(0, now - s.segmentStart) : 0;
  return s.drivenInCycleMs + running;
}

/** Quanto falta para o limite de 5h30 (negativo = passou). */
export function remainingMs(s: DriveState, now: number): number {
  return DRIVE_LIMIT_MS - continuousMs(s, now);
}

/** Total dirigido hoje (inclui o trecho em andamento). */
export function todayMs(s: DriveState, now: number): number {
  const base = rollDay(s, now);
  const running = base.mode === 'driving' && base.segmentStart != null ? Math.max(0, now - base.segmentStart) : 0;
  return base.todayDrivenMs + running;
}

/** Descanso válido já feito no ciclo (inclui a pausa em andamento, se já for longa o bastante). */
export function restDoneMs(s: DriveState, now: number): number {
  const cur = s.mode === 'paused' && s.pauseStart != null ? now - s.pauseStart : 0;
  return s.restInCycleMs + (cur >= MIN_PAUSE_MS ? cur : 0);
}

export type DriveStatus = 'ok' | 'atencao' | 'urgente' | 'limite';

/** Situação para colorir a tela: ok, faltam ≤30 min, faltam ≤15 min, passou do limite. */
export function driveStatus(s: DriveState, now: number): DriveStatus {
  if (s.mode !== 'driving') return 'ok';
  const r = remainingMs(s, now);
  if (r <= 0) return 'limite';
  if (r <= 15 * MIN) return 'urgente';
  if (r <= 30 * MIN) return 'atencao';
  return 'ok';
}

/** Começa ou retoma a direção. Uma pausa longa o bastante conta como descanso. */
export function startDriving(prev: DriveState, now: number): DriveState {
  let s = rollDay(prev, now);
  if (s.mode === 'driving') return s;
  if (s.mode === 'paused' && s.pauseStart != null) {
    const pause = now - s.pauseStart;
    const rest = s.restInCycleMs + (pause >= MIN_PAUSE_MS ? pause : 0);
    s = rest >= REST_REQUIRED_MS
      ? { ...s, drivenInCycleMs: 0, restInCycleMs: 0 } // descansou 30 min: novo ciclo
      : { ...s, restInCycleMs: rest };
  }
  return { ...s, mode: 'driving', segmentStart: now, pauseStart: null };
}

/** Fecha o trecho em andamento somando no ciclo e no dia. */
function closeSegment(s: DriveState, now: number): DriveState {
  if (s.mode !== 'driving' || s.segmentStart == null) return s;
  const seg = Math.max(0, now - s.segmentStart);
  return { ...s, drivenInCycleMs: s.drivenInCycleMs + seg, todayDrivenMs: s.todayDrivenMs + seg, segmentStart: null };
}

/** Pausa (parou o caminhão). */
export function pauseDriving(prev: DriveState, now: number): DriveState {
  const s = closeSegment(rollDay(prev, now), now);
  if (s.mode !== 'driving') return s;
  return { ...s, mode: 'paused', pauseStart: now };
}

/** Encerra a jornada: fecha o trecho; o próximo início é um ciclo novo. */
export function endJourney(prev: DriveState, now: number): DriveState {
  const s = closeSegment(rollDay(prev, now), now);
  return { ...s, mode: 'off', segmentStart: null, pauseStart: null, drivenInCycleMs: 0, restInCycleMs: 0 };
}

/**
 * Horários (ms) dos avisos a agendar a partir de agora, enquanto dirige:
 * 30 min antes, 15 min antes e no limite. Os que já passaram ficam de fora.
 */
export function warningTimes(s: DriveState, now: number): { at: number; minutesLeft: number }[] {
  if (s.mode !== 'driving') return [];
  const r = remainingMs(s, now);
  return WARN_OFFSETS_MS
    .map((off) => ({ at: now + r - off, minutesLeft: Math.round(off / MIN) }))
    .filter((w) => w.at > now);
}

/** "4h12" / "35 min" */
export function fmtDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / MIN));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${m} min`;
}

import { financeCashflow } from '@/data/finance';

const MONTHS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

/** Tendência média (variação mês a mês) de uma série. */
function slope(a: number[]): number {
  if (a.length < 2) return 0;
  let s = 0;
  for (let i = 1; i < a.length; i++) s += a[i] - a[i - 1];
  return s / (a.length - 1);
}

/**
 * Projeta os próximos `periods` meses de entradas e saídas a partir da
 * tendência recente (com amortecimento p/ não explodir a curva).
 * Base para um modelo de IA futuro alimentado pela telemetria + histórico.
 */
export function forecastCashflow(
  labels: string[],
  inc: number[],
  exp: number[],
  periods = 3,
): { labels: string[]; inc: number[]; exp: number[] } {
  const n = inc.length;
  if (n === 0) return { labels: [], inc: [], exp: [] };

  const incSlope = slope(inc.slice(-4)) * 0.6;
  const expSlope = slope(exp.slice(-4)) * 0.6;
  const lastIdx = MONTHS_PT.findIndex((m) => m.toLowerCase() === labels[n - 1]?.toLowerCase());

  const outL: string[] = [];
  const outI: number[] = [];
  const outE: number[] = [];
  let li = inc[n - 1];
  let le = exp[n - 1];
  for (let k = 1; k <= periods; k++) {
    li = Math.max(0, Math.round(li + incSlope));
    le = Math.max(0, Math.round(le + expSlope));
    outI.push(li);
    outE.push(le);
    outL.push(lastIdx >= 0 ? MONTHS_PT[(lastIdx + k) % 12] : `+${k}`);
  }
  return { labels: outL, inc: outI, exp: outE };
}

/**
 * Projeção de resultado dos próximos 30 dias.
 * Usa a média do resultado (entradas - saídas) dos últimos 3 meses realizados.
 */
export function financeProjection() {
  const s = financeCashflow['6'];
  const nets = s.inc.map((v, i) => v - (s.exp[i] || 0));
  const recent = nets.slice(-3);
  const avg = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 0;
  const last = nets[nets.length - 1] ?? 0;
  const projected = Math.round(avg);
  const trendPct = last ? ((avg - last) / Math.abs(last)) * 100 : 0;
  return { saldo: nets.reduce((a, b) => a + b, 0), avg, projected, trendPct, up: projected >= last };
}

export const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
/** Formato compacto: R$ 12,3k / R$ 1,2M. */
export const brlK = (v: number) => {
  const a = Math.abs(v);
  if (a >= 1_000_000) return `R$ ${(v / 1_000_000).toFixed(1).replace('.', ',')}M`;
  if (a >= 1000) return `R$ ${(v / 1000).toFixed(1).replace('.', ',')}k`;
  return `R$ ${Math.round(v)}`;
};

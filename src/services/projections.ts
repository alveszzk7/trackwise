import { financeCashflow } from '@/data/finance';

/**
 * Motor de projeção simples (base para IA futura).
 * Usa a média do resultado mensal (entradas - saídas) dos meses realizados
 * para estimar o saldo dos próximos 30 dias.
 */
export function financeProjection() {
  const s = financeCashflow['12'];
  const nets = s.inc.map((v, i) => v - (s.exp[i] || 0));
  const saldo = nets.reduce((a, b) => a + b, 0);
  const avg = nets.length ? saldo / nets.length : 0;
  const projected = saldo + avg;
  const trendPct = saldo ? (avg / saldo) * 100 : 0;
  return { saldo, avg, projected, trendPct, up: avg >= 0 };
}

export const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

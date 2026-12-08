/**
 * Cálculos do Caixa — funções puras sobre os lançamentos REAIS (banco + fila
 * offline) e as contas a pagar/receber. Nada de dado de exemplo: sem
 * lançamento, a tela mostra vazio.
 *
 * Datas sempre como texto ISO "AAAA-MM-DD" (comparação por texto, sem fuso).
 */

export type CashKind = 'receita' | 'despesa';

export type CashTx = {
  id: string;
  kind: CashKind;
  category: string;
  amount: number; // reais, sempre positivo
  date: string; // AAAA-MM-DD
  note?: string | null;
  pending?: boolean; // na fila do aparelho, ainda não subiu
  at?: string | null; // quando foi lançado (ISO com hora)
};

/** "2026-12-07" -> "07/12/2026". */
export function brDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

/** Hora local em que o lançamento foi feito ("20:51"), ou null. */
export function txTime(t: { at?: string | null }): string | null {
  if (!t.at) return null;
  const d = new Date(t.at);
  if (Number.isNaN(d.getTime())) return null;
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export type CashPayable = {
  id: string;
  kind: 'pagar' | 'receber';
  description: string;
  amount: number;
  dueDate: string; // AAAA-MM-DD
  paidAt?: string | null;
};

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MONTHS_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Cores das categorias (mesma categoria = mesma cor, em qualquer mês). */
const PALETTE = ['#3355FF', '#FF8A3D', '#12B76A', '#A855F7', '#F04438', '#0BA5EC', '#EAB308', '#64748B'];

/** "AAAA-MM-DD" de uma data local (sem fuso). */
export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Soma `delta` dias a uma data ISO. */
export function addDaysIso(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y, m - 1, d + delta));
}

/** "AAAA-MM" do mês de uma data ISO. */
export const monthOf = (iso: string) => iso.slice(0, 7);

/** Soma `delta` meses a um "AAAA-MM". */
export function addMonths(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const t = y * 12 + (m - 1) + delta;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`;
}

/** "outubro de 2026". */
export function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTHS[m - 1]} de ${y}`;
}

/** "out" (para eixos do gráfico). */
export const monthAbbr = (ym: string) => MONTHS_ABBR[Number(ym.slice(5, 7)) - 1] ?? ym;

/** "28 out" de uma data ISO. */
export function dayLabel(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${MONTHS_ABBR[m - 1]}`;
}

/** Diferença em dias inteiros entre duas datas ISO (b − a). */
export function daysBetween(a: string, b: string): number {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86_400_000);
}

/** Placa citada na observação ("Diesel · RTK-2F19" → "RTK-2F19"). */
export function plateFromNote(note?: string | null): string | null {
  if (!note) return null;
  const m = note.toUpperCase().match(/\b([A-Z]{3}-?\d[A-Z0-9]\d{2})\b/);
  return m ? m[1] : null;
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

// ---- conversores (banco / fila offline -> formato do caixa) ------------------
// Caixa e Home usam os mesmos, então os números das duas telas sempre batem.

/** Lançamento vindo do banco (ListFinanceEntries). */
export function fromDbEntry(e: { id: string; kind: string; category: string; amount: number; date: string; note?: string | null; createdAt?: string | null }): CashTx {
  return {
    id: e.id,
    kind: e.kind === 'receita' ? 'receita' : 'despesa',
    category: e.category,
    amount: e.amount,
    date: String(e.date).slice(0, 10),
    note: e.note ?? null,
    at: e.createdAt ?? null,
  };
}

/** Lançamento ainda na fila do aparelho (EntriesContext). */
export function fromLocalEntry(e: { id: string; type: CashKind; category: string; amount: number; vehicle?: string; isoDate?: string; createdAt: number; pendingSync: boolean }): CashTx {
  return {
    id: e.id,
    kind: e.type,
    category: e.category,
    amount: e.amount,
    date: e.isoDate ?? isoDate(new Date(e.createdAt)),
    note: e.vehicle ? `${e.category} · ${e.vehicle}` : null,
    pending: e.pendingSync,
    at: new Date(e.createdAt).toISOString(),
  };
}

/** Conta vinda do banco (ListPayables). */
export function fromDbPayable(p: { id: string; kind: string; description: string; amount: number; dueDate: string; paidAt?: string | null }): CashPayable {
  return {
    id: p.id,
    kind: p.kind === 'receber' ? 'receber' : 'pagar',
    description: p.description,
    amount: p.amount,
    dueDate: String(p.dueDate).slice(0, 10),
    paidAt: p.paidAt ? String(p.paidAt).slice(0, 10) : null,
  };
}

export type MonthSummary = { inc: number; exp: number; result: number; margin: number; count: number };

/** Entradas, saídas, resultado e margem de um mês. */
export function summarizeMonth(txs: CashTx[], ym: string): MonthSummary {
  const inMonth = txs.filter((t) => monthOf(t.date) === ym);
  const inc = sum(inMonth.filter((t) => t.kind === 'receita').map((t) => t.amount));
  const exp = sum(inMonth.filter((t) => t.kind === 'despesa').map((t) => t.amount));
  const result = inc - exp;
  return { inc, exp, result, margin: inc > 0 ? (result / inc) * 100 : 0, count: inMonth.length };
}

/** Variação % de `now` sobre `before` (null quando não dá para comparar). */
export function changePct(now: number, before: number): number | null {
  if (!before) return null;
  return ((now - before) / Math.abs(before)) * 100;
}

/** Saldo acumulado realizado até o fim do mês `ym` (todas as entradas − saídas). */
export function balanceUntil(txs: CashTx[], ym: string): number {
  let b = 0;
  for (const t of txs) if (monthOf(t.date) <= ym) b += t.kind === 'receita' ? t.amount : -t.amount;
  return b;
}

/** Série mensal (n meses terminando em `endYm`) para o gráfico. */
export function monthlySeries(txs: CashTx[], endYm: string, n = 6) {
  const out: { ym: string; label: string; inc: number; exp: number }[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const ym = addMonths(endYm, -k);
    const s = summarizeMonth(txs, ym);
    out.push({ ym, label: monthAbbr(ym), inc: s.inc, exp: s.exp });
  }
  return out;
}

export type CategorySlice = { name: string; value: number; pct: number; color: string };

/** Para onde foi o dinheiro: top categorias de um tipo no mês (resto em "Outros"). */
export function categoryBreakdown(txs: CashTx[], ym: string, kind: CashKind = 'despesa', top = 5): CategorySlice[] {
  const totals = new Map<string, number>();
  for (const t of txs) {
    if (t.kind !== kind || monthOf(t.date) !== ym) continue;
    const name = t.category.trim() || 'Sem categoria';
    totals.set(name, (totals.get(name) ?? 0) + t.amount);
  }
  const total = sum([...totals.values()]);
  if (total <= 0) return [];
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const head = sorted.slice(0, top);
  const rest = sum(sorted.slice(top).map(([, v]) => v));
  const rows = rest > 0 ? [...head, ['Outros', rest] as [string, number]] : head;
  return rows.map(([name, value], i) => ({
    name,
    value,
    pct: Math.round((value / total) * 100),
    color: name === 'Outros' ? PALETTE[PALETTE.length - 1] : PALETTE[i % (PALETTE.length - 1)],
  }));
}

export type DayGroup = { date: string; label: string; net: number; items: CashTx[] };

/** Agrupa por dia (mais recente primeiro), com "Hoje" e "Ontem". */
export function groupByDay(txs: CashTx[], today: string): DayGroup[] {
  const map = new Map<string, CashTx[]>();
  for (const t of txs) (map.get(t.date) ?? map.set(t.date, []).get(t.date)!).push(t);
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, items]) => {
      const diff = daysBetween(date, today);
      const label = diff === 0 ? `Hoje · ${brDate(date)}` : diff === 1 ? `Ontem · ${brDate(date)}` : brDate(date);
      const net = sum(items.map((t) => (t.kind === 'receita' ? t.amount : -t.amount)));
      return { date, label, net, items };
    });
}

export type PayablesSummary = {
  toPay: number; // a pagar em aberto (tudo)
  toReceive: number; // a receber em aberto (tudo)
  overdueCount: number; // vencidas em aberto (pagar + receber)
  overdueAmount: number;
  dueSoonCount: number; // vencem nos próximos 7 dias
  monthToPay: number; // a pagar em aberto com vencimento até o fim do mês
  monthToReceive: number; // a receber em aberto com vencimento até o fim do mês
};

/** Resumo das contas em aberto em relação a `today`. */
export function payablesSummary(ps: CashPayable[], today: string): PayablesSummary {
  const open = ps.filter((p) => !p.paidAt);
  const endOfMonth = `${monthOf(today)}-31`;
  const s: PayablesSummary = { toPay: 0, toReceive: 0, overdueCount: 0, overdueAmount: 0, dueSoonCount: 0, monthToPay: 0, monthToReceive: 0 };
  for (const p of open) {
    if (p.kind === 'pagar') s.toPay += p.amount; else s.toReceive += p.amount;
    const d = daysBetween(today, p.dueDate);
    if (d < 0) { s.overdueCount += 1; s.overdueAmount += p.amount; }
    else if (d <= 7) s.dueSoonCount += 1;
    if (p.dueDate <= endOfMonth) {
      if (p.kind === 'pagar') s.monthToPay += p.amount; else s.monthToReceive += p.amount;
    }
  }
  return s;
}

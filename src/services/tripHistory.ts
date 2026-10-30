/**
 * Histórico de viagens do motorista (funções puras): resumo, cidades mais
 * visitadas, estados e linha do tempo por mês.
 */
// Caminhos relativos (não "@/") para rodar também nos testes do Jest.
import { cityFromLabel, matchCity, UFS } from './cities';
import { addMonths, monthLabel, monthOf } from './cash';

export type HistTrip = { id: string; date: string; origin: string; destination: string; distanceKm: number; plate?: string | null; active?: boolean };
export type Period = 'mes' | '3m' | 'ano' | 'tudo';

/**
 * Nome padrão da cidade ("Curitiba, PR"). Viagens antigas foram digitadas à mão
 * ("Sete Lagoas/MG", "curitiba - pr"): tenta casar com a lista do IBGE; se não
 * der, mantém o texto como veio.
 */
export function cityKey(raw: string): string {
  const t = (raw ?? '').trim();
  if (!t) return '';
  const ok = cityFromLabel(t);
  if (ok) return ok.label;
  const m = t.match(/^(.*?)\s*[/,-]\s*([A-Za-z]{2})$/);
  if (m && UFS.includes(m[2].toUpperCase())) return matchCity(m[1], m[2])?.label ?? t;
  return matchCity(t)?.label ?? t;
}

export const ufOf = (label: string) => (label.match(/,\s*([A-Z]{2})$/) ?? [])[1] ?? null;

export function inPeriod(trips: HistTrip[], period: Period, today: string): HistTrip[] {
  if (period === 'tudo') return trips;
  const ym = monthOf(today);
  const from = period === 'mes' ? ym : period === '3m' ? addMonths(ym, -2) : addMonths(ym, -11);
  return trips.filter((t) => monthOf(t.date) >= from);
}

export type CityVisit = { label: string; visits: number; lastDate: string };

export function summarize(trips: HistTrip[]) {
  const visits = new Map<string, CityVisit>();
  const touch = (raw: string, date: string) => {
    const label = cityKey(raw);
    if (!label) return;
    const v = visits.get(label) ?? { label, visits: 0, lastDate: date };
    v.visits += 1;
    if (date > v.lastDate) v.lastDate = date;
    visits.set(label, v);
  };
  let km = 0;
  for (const t of trips) {
    km += t.distanceKm || 0;
    touch(t.origin, t.date);
    touch(t.destination, t.date);
  }
  const cities = [...visits.values()].sort((a, b) => b.visits - a.visits || (a.lastDate < b.lastDate ? 1 : -1));
  const states = [...new Set(cities.map((c) => ufOf(c.label)).filter((x): x is string => !!x))].sort();
  return { count: trips.length, km, cities, states };
}

export type MonthGroup = { ym: string; label: string; km: number; trips: HistTrip[] };

/** Linha do tempo: meses do mais recente para o mais antigo. */
export function byMonth(trips: HistTrip[]): MonthGroup[] {
  const map = new Map<string, HistTrip[]>();
  for (const t of trips) {
    const ym = monthOf(t.date);
    (map.get(ym) ?? map.set(ym, []).get(ym)!).push(t);
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([ym, ts]) => ({
      ym,
      label: monthLabel(ym),
      km: ts.reduce((s, t) => s + (t.distanceKm || 0), 0),
      trips: ts.sort((a, b) => (a.date < b.date ? 1 : -1)),
    }));
}

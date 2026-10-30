import { byMonth, cityKey, inPeriod, summarize, type HistTrip } from '../tripHistory';

const t = (id: string, date: string, origin: string, destination: string, km = 100): HistTrip => ({ id, date, origin, destination, distanceKm: km });

const TRIPS: HistTrip[] = [
  t('1', '2026-10-28', 'Campinas, SP', 'Curitiba, PR', 470),
  t('2', '2026-10-05', 'Curitiba, PR', 'Campinas, SP', 470),
  t('3', '2026-09-12', 'Campinas, SP', 'Belo Horizonte, MG', 590),
  t('4', '2025-12-01', 'Sete Lagoas/MG', 'santos - sp', 640), // digitado à mão (antigo)
];

describe('cityKey', () => {
  it('padroniza nomes digitados à mão com a lista do IBGE', () => {
    expect(cityKey('Sete Lagoas/MG')).toBe('Sete Lagoas, MG');
    expect(cityKey('santos - sp')).toBe('Santos, SP');
    expect(cityKey('Curitiba, PR')).toBe('Curitiba, PR');
    expect(cityKey('Pátio da Cargill')).toBe('Pátio da Cargill'); // não é cidade: mantém
  });
});

describe('summarize', () => {
  it('conta viagens, km, cidades (mais visitadas primeiro) e estados', () => {
    const s = summarize(TRIPS);
    expect(s.count).toBe(4);
    expect(s.km).toBe(2170);
    expect(s.cities[0]).toMatchObject({ label: 'Campinas, SP', visits: 3, lastDate: '2026-10-28' });
    expect(s.cities.map((c) => c.label)).toContain('Sete Lagoas, MG');
    expect(s.states).toEqual(['MG', 'PR', 'SP']);
  });
});

describe('inPeriod / byMonth', () => {
  it('filtra pelo período', () => {
    expect(inPeriod(TRIPS, 'mes', '2026-10-30').map((x) => x.id)).toEqual(['1', '2']);
    expect(inPeriod(TRIPS, '3m', '2026-10-30')).toHaveLength(3);
    expect(inPeriod(TRIPS, 'ano', '2026-10-30')).toHaveLength(4);
    expect(inPeriod(TRIPS, 'tudo', '2026-10-30')).toHaveLength(4);
  });
  it('agrupa por mês, do mais recente, com km do mês', () => {
    const g = byMonth(TRIPS);
    expect(g.map((m) => m.ym)).toEqual(['2026-10', '2026-09', '2025-12']);
    expect(g[0]).toMatchObject({ label: 'outubro de 2026', km: 940 });
    expect(g[0].trips[0].id).toBe('1');
  });
});

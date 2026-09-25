import { rankDrivers, fleetBaselines, gradeOf, type ScoreTrip } from '../driverScore';

const trip = (o: Partial<ScoreTrip>): ScoreTrip => ({
  origin: 'SP', destination: 'RJ', distanceKm: 400, freightValue: 5000, tollCost: 0, otherCost: 0,
  fuelEntries_on_trip: [{ totalCost: 700, liters: 100 }], ...o,
});

// João: econômico e na rota. Marcos: gastão e caminho mais longo.
const TRIPS: ScoreTrip[] = [
  trip({ driver: 'João', distanceKm: 400, fuelEntries_on_trip: [{ totalCost: 700, liters: 100 }] }),   // 4,0 km/l
  trip({ driver: 'João', distanceKm: 400, fuelEntries_on_trip: [{ totalCost: 700, liters: 100 }] }),   // 4,0 km/l
  trip({ driver: 'Marcos', distanceKm: 500, fuelEntries_on_trip: [{ totalCost: 1200, liters: 180 }] }), // rota longa, ~2,8
  trip({ driver: 'Marcos', distanceKm: 400, fuelEntries_on_trip: [{ totalCost: 900, liters: 140 }] }),  // ~2,9
];

describe('fleetBaselines', () => {
  it('calcula km/l e mediana por rota', () => {
    const b = fleetBaselines(TRIPS);
    expect(b.kmPerLiter).toBeCloseTo(1700 / 520, 2);
    // rota SP→RJ: distâncias [400,400,500,400] -> mediana 400
    expect(b.laneMedian.get('sp→rj')).toBe(400);
  });
});

describe('rankDrivers', () => {
  it('ranqueia o motorista mais econômico à frente', () => {
    const r = rankDrivers(TRIPS);
    expect(r.map((d) => d.driver)).toEqual(['João', 'Marcos']);
    expect(r[0].score).toBeGreaterThan(r[1].score);
  });

  it('dá nota alta de economia para quem roda mais km/l que a frota', () => {
    const joao = rankDrivers(TRIPS).find((d) => d.driver === 'João')!;
    const eco = joao.factors.find((f) => f.key === 'economia')!;
    expect(eco.available).toBe(true);
    expect(eco.score).toBeGreaterThan(70);
    expect(joao.flags.some((f) => /economia/i.test(f))).toBe(true);
  });

  it('penaliza rota mais longa que a mediana e gera alerta', () => {
    const marcos = rankDrivers(TRIPS).find((d) => d.driver === 'Marcos')!;
    const rota = marcos.factors.find((f) => f.key === 'rota')!;
    expect(rota.available).toBe(true);
    expect(rota.score).toBeLessThan(100);
    expect(marcos.flags.some((f) => /km a mais|caminho/i.test(f))).toBe(true);
  });

  it('mantém o fator de telemetria pendente quando não há dados', () => {
    const joao = rankDrivers(TRIPS).find((d) => d.driver === 'João')!;
    const cond = joao.factors.find((f) => f.key === 'conducao')!;
    expect(cond.available).toBe(false);
    expect(cond.detail).toMatch(/aguardando/i);
  });

  it('usa a telemetria quando fornecida (excessos derrubam a nota de condução)', () => {
    const semTele = rankDrivers(TRIPS).find((d) => d.driver === 'Marcos')!;
    const comTele = rankDrivers(TRIPS, { Marcos: { km: 1000, speeding: 60, harshBrake: 30 } }).find((d) => d.driver === 'Marcos')!;
    const c1 = semTele.factors.find((f) => f.key === 'conducao')!;
    const c2 = comTele.factors.find((f) => f.key === 'conducao')!;
    expect(c1.available).toBe(false);
    expect(c2.available).toBe(true);
    expect(c2.score).toBeLessThan(40);
    expect(comTele.score).toBeLessThan(semTele.score); // telemetria ruim baixa a nota final
  });

  it('não pune quem não tem telemetria: nota usa só os fatores com dado', () => {
    // Motorista só com frete (sem combustível nem rota repetida) ainda recebe nota.
    const soFrete: ScoreTrip[] = [
      { driver: 'Ana', origin: 'X', destination: 'Y', distanceKm: 300, freightValue: 4000, fuelEntries_on_trip: [] },
    ];
    const r = rankDrivers(soFrete);
    expect(r).toHaveLength(1);
    expect(Number.isFinite(r[0].score)).toBe(true);
    expect(r[0].factors.find((f) => f.key === 'margem')!.available).toBe(true);
    expect(r[0].factors.find((f) => f.key === 'economia')!.available).toBe(false);
  });

  it('ignora viagens sem motorista e lida com lista vazia', () => {
    expect(rankDrivers([])).toEqual([]);
    expect(rankDrivers([{ distanceKm: 100 }])).toEqual([]);
  });
});

describe('gradeOf', () => {
  it('classifica as faixas', () => {
    expect(gradeOf(90)).toBe('excelente');
    expect(gradeOf(75)).toBe('bom');
    expect(gradeOf(55)).toBe('atencao');
    expect(gradeOf(30)).toBe('critico');
  });
});

import { rankDrivers, fleetBaselines, gradeOf, MIN_TRIPS, type ScoreTrip } from '../driverScore';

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
    expect(eco.pillar).toBe('eficiencia');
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

  it('mantém as regras de segurança pendentes quando não há telemetria', () => {
    const joao = rankDrivers(TRIPS).find((d) => d.driver === 'João')!;
    for (const key of ['velocidade', 'freada', 'aceleracao', 'noturno'] as const) {
      const f = joao.factors.find((x) => x.key === key)!;
      expect(f.available).toBe(false);
      expect(f.pillar).toBe('seguranca');
      expect(f.detail).toMatch(/aguardando/i);
    }
  });

  it('usa a telemetria quando fornecida (excessos derrubam a nota e a final)', () => {
    const semTele = rankDrivers(TRIPS).find((d) => d.driver === 'Marcos')!;
    const comTele = rankDrivers(TRIPS, { Marcos: { km: 1000, speeding: 60, harshBrake: 30 } })
      .find((d) => d.driver === 'Marcos')!;
    const vSem = semTele.factors.find((f) => f.key === 'velocidade')!;
    const vCom = comTele.factors.find((f) => f.key === 'velocidade')!;
    expect(vSem.available).toBe(false);
    expect(vCom.available).toBe(true);
    expect(vCom.score).toBeLessThan(20); // 6 excessos / 100 km derruba forte
    expect(comTele.flags.some((f) => /velocidade/i.test(f))).toBe(true);
    expect(comTele.score).toBeLessThan(semTele.score);
  });

  it('curva e jornada só entram quando a telemetria traz esses campos', () => {
    const base = rankDrivers(TRIPS, { Marcos: { km: 1000, speeding: 1 } }).find((d) => d.driver === 'Marcos')!;
    expect(base.factors.find((f) => f.key === 'curva')!.available).toBe(false);
    expect(base.factors.find((f) => f.key === 'jornada')!.available).toBe(false);

    const full = rankDrivers(TRIPS, { Marcos: { km: 1000, speeding: 1, harshCorner: 2, restViolations: 1 } })
      .find((d) => d.driver === 'Marcos')!;
    expect(full.factors.find((f) => f.key === 'curva')!.available).toBe(true);
    const jornada = full.factors.find((f) => f.key === 'jornada')!;
    expect(jornada.available).toBe(true);
    expect(jornada.score).toBe(85); // 1 violação = -15
    expect(full.flags.some((f) => /descanso/i.test(f))).toBe(true);
  });

  it('avalia documentos: vencido derruba a nota e gera alerta', () => {
    const r = rankDrivers(TRIPS, undefined, { João: { expired: 1, dueSoon: 0, total: 3 } });
    const joao = r.find((d) => d.driver === 'João')!;
    const doc = joao.factors.find((f) => f.key === 'documentos')!;
    expect(doc.available).toBe(true);
    expect(doc.pillar).toBe('conformidade');
    expect(doc.score).toBe(60); // 1 vencido = -40
    expect(joao.flags.some((f) => /vencido/i.test(f))).toBe(true);
    // Sem documentos cadastrados, a regra fica pendente (Marcos).
    expect(r.find((d) => d.driver === 'Marcos')!.factors.find((f) => f.key === 'documentos')!.available).toBe(false);
  });

  it('marca a nota como provisória até completar 5 viagens', () => {
    const poucas = rankDrivers(TRIPS).find((d) => d.driver === 'João')!;
    expect(poucas.trips).toBeLessThan(MIN_TRIPS);
    expect(poucas.provisional).toBe(true);

    const muitas: ScoreTrip[] = Array.from({ length: 5 }, () => trip({ driver: 'Ana' }));
    const ana = rankDrivers(muitas).find((d) => d.driver === 'Ana')!;
    expect(ana.trips).toBe(5);
    expect(ana.provisional).toBe(false);
  });

  it('coloca notas firmes na frente das provisórias no ranking', () => {
    const mix: ScoreTrip[] = [
      ...Array.from({ length: 5 }, () => trip({ driver: 'Firme', distanceKm: 400, fuelEntries_on_trip: [{ totalCost: 900, liters: 160 }] })),
      trip({ driver: 'Novato', distanceKm: 400, fuelEntries_on_trip: [{ totalCost: 500, liters: 100 }] }), // economicíssimo, mas 1 viagem
    ];
    const r = rankDrivers(mix);
    expect(r[0].driver).toBe('Firme'); // firme vem antes mesmo com nota menor
    expect(r[0].provisional).toBe(false);
    expect(r[1].provisional).toBe(true);
  });

  it('não pune quem não tem telemetria: nota usa só os fatores com dado', () => {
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
  it('classifica as faixas (atenção a partir de 55)', () => {
    expect(gradeOf(90)).toBe('excelente');
    expect(gradeOf(75)).toBe('bom');
    expect(gradeOf(60)).toBe('atencao');
    expect(gradeOf(55)).toBe('atencao');
    expect(gradeOf(54)).toBe('critico');
    expect(gradeOf(30)).toBe('critico');
  });
});

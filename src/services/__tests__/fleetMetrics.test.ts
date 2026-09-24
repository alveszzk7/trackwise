import {
  tripMargin,
  avgFuelCostPerKm,
  kmPerLiter,
  fleetCostPerKm,
  tripsSummary,
  payableStatus,
  payablesSummary,
  daysUntilDue,
  type TripLike,
  type FuelLike,
  type PayableLike,
} from '../fleetMetrics';

describe('tripMargin', () => {
  it('usa o custo REAL de diesel quando há abastecimento vinculado', () => {
    const trip: TripLike = {
      distanceKm: 420,
      freightValue: 5100,
      tollCost: 186,
      otherCost: 0,
      fuelEntries_on_trip: [{ totalCost: 1990.66, liters: 340 }],
    };

    const m = tripMargin(trip);

    expect(m.fuelSource).toBe('real');
    expect(m.fuelCost).toBeCloseTo(1990.66, 2);
    expect(m.totalCost).toBeCloseTo(2176.66, 2);
    expect(m.margin).toBeCloseTo(2923.34, 2);
    expect(m.marginPct).toBeCloseTo(57.32, 1);
    expect(m.costPerKm).toBeCloseTo(5.18, 2);
    expect(m.revenuePerKm).toBeCloseTo(12.14, 2);
  });

  it('soma múltiplos abastecimentos da mesma viagem', () => {
    const m = tripMargin({
      distanceKm: 800,
      freightValue: 9000,
      fuelEntries_on_trip: [
        { totalCost: 1200, liters: 200 },
        { totalCost: 900, liters: 150 },
      ],
    });
    expect(m.fuelCost).toBe(2100);
    expect(m.margin).toBe(6900);
  });

  it('ESTIMA o diesel quando não há abastecimento vinculado, e marca como estimado', () => {
    const m = tripMargin({ distanceKm: 400, freightValue: 5000 }, 4.5);

    expect(m.fuelSource).toBe('estimado');
    expect(m.fuelCost).toBe(1800); // 400 km * 4,50/km
    expect(m.margin).toBe(3200);
  });

  it('não inventa custo quando não há dado nenhum de combustível', () => {
    const m = tripMargin({ distanceKm: 400, freightValue: 5000 });

    expect(m.fuelSource).toBe('sem-dados');
    expect(m.fuelCost).toBe(0);
  });

  it('aceita margem negativa (frete que deu prejuízo)', () => {
    const m = tripMargin({
      distanceKm: 300,
      freightValue: 1000,
      tollCost: 200,
      fuelEntries_on_trip: [{ totalCost: 1500, liters: 250 }],
    });
    expect(m.margin).toBe(-700);
    expect(m.marginPct).toBeCloseTo(-70, 5);
  });

  it('não divide por zero com km ou receita zerados', () => {
    const m = tripMargin({ distanceKm: 0, freightValue: 0, tollCost: 100 });
    expect(m.costPerKm).toBe(0);
    expect(m.revenuePerKm).toBe(0);
    expect(m.marginPct).toBe(0);
    expect(Number.isFinite(m.margin)).toBe(true);
  });

  it('trata campos nulos vindos do banco como zero', () => {
    const m = tripMargin({
      distanceKm: 100,
      freightValue: 1000,
      tollCost: null,
      otherCost: null,
      fuelEntries_on_trip: null,
    });
    expect(m.totalCost).toBe(0);
    expect(m.margin).toBe(1000);
  });
});

describe('avgFuelCostPerKm (tanque-a-tanque)', () => {
  it('calcula pelo delta de hodômetro entre abastecimentos', () => {
    const fuels: FuelLike[] = [
      { odometerKm: 100000, liters: 300, totalCost: 1800 }, // base (não conta custo)
      { odometerKm: 100600, liters: 200, totalCost: 1200 }, // 600 km / R$1200
    ];
    // 1200 / 600 = 2,00 por km
    expect(avgFuelCostPerKm(fuels)).toBeCloseTo(2, 5);
  });

  it('retorna 0 (em vez de chutar) com menos de dois registros', () => {
    expect(avgFuelCostPerKm([])).toBe(0);
    expect(avgFuelCostPerKm([{ odometerKm: 1000, liters: 100, totalCost: 600 }])).toBe(0);
  });

  it('ignora par com hodômetro inconsistente (andou para trás)', () => {
    const fuels: FuelLike[] = [
      { odometerKm: 100000, liters: 300, totalCost: 1800 },
      { odometerKm: 100500, liters: 250, totalCost: 1500 }, // 500 km / 1500
      { odometerKm: 100500, liters: 100, totalCost: 600 }, // delta 0 -> ignorado
    ];
    expect(avgFuelCostPerKm(fuels)).toBeCloseTo(3, 5);
  });

  it('ignora registros sem hodômetro', () => {
    const fuels: FuelLike[] = [
      { liters: 100, totalCost: 600 },
      { odometerKm: 200000, liters: 300, totalCost: 1800 },
      { odometerKm: 200400, liters: 200, totalCost: 1200 },
    ];
    expect(avgFuelCostPerKm(fuels)).toBeCloseTo(3, 5);
  });
});

describe('kmPerLiter', () => {
  it('calcula o consumo real entre abastecimentos', () => {
    const fuels: FuelLike[] = [
      { odometerKm: 50000, liters: 200, totalCost: 1200 },
      { odometerKm: 50600, liters: 200, totalCost: 1200 }, // 600 km / 200 L = 3,0
    ];
    expect(kmPerLiter(fuels)).toBeCloseTo(3, 5);
  });

  it('retorna 0 sem dados suficientes', () => {
    expect(kmPerLiter([{ odometerKm: 1, liters: 1, totalCost: 1 }])).toBe(0);
  });
});

describe('fleetCostPerKm e tripsSummary', () => {
  const trips: TripLike[] = [
    {
      distanceKm: 400,
      freightValue: 5000,
      tollCost: 200,
      fuelEntries_on_trip: [{ totalCost: 1800, liters: 300 }],
    },
    {
      distanceKm: 600,
      freightValue: 7000,
      tollCost: 300,
      fuelEntries_on_trip: [{ totalCost: 2700, liters: 450 }],
    },
  ];

  it('custo por km da frota = custo total / km total', () => {
    // (2000 + 3000) / 1000 km = 5,00
    expect(fleetCostPerKm(trips)).toBeCloseTo(5, 5);
  });

  it('consolida receita, custo, margem e km', () => {
    const s = tripsSummary(trips);
    expect(s.trips).toBe(2);
    expect(s.km).toBe(1000);
    expect(s.revenue).toBe(12000);
    expect(s.totalCost).toBe(5000);
    expect(s.margin).toBe(7000);
    expect(s.marginPct).toBeCloseTo(58.33, 1);
    expect(s.revenuePerKm).toBeCloseTo(12, 5);
  });

  it('lida com lista vazia sem quebrar', () => {
    const s = tripsSummary([]);
    expect(s.trips).toBe(0);
    expect(s.costPerKm).toBe(0);
    expect(s.marginPct).toBe(0);
  });
});

describe('contas a pagar / receber', () => {
  const HOJE = '2026-09-24';

  it('classifica pago, vencida, vence hoje e a vencer', () => {
    expect(payableStatus({ kind: 'pagar', amount: 100, dueDate: '2026-09-01', paidAt: '2026-09-02' }, HOJE)).toBe('pago');
    expect(payableStatus({ kind: 'pagar', amount: 100, dueDate: '2026-09-23' }, HOJE)).toBe('vencida');
    expect(payableStatus({ kind: 'pagar', amount: 100, dueDate: HOJE }, HOJE)).toBe('vence-hoje');
    expect(payableStatus({ kind: 'pagar', amount: 100, dueDate: '2026-10-05' }, HOJE)).toBe('a-vencer');
  });

  it('conta vencida continua vencida mesmo com data antiga, mas paga não', () => {
    const antiga: PayableLike = { kind: 'pagar', amount: 500, dueDate: '2020-01-01' };
    expect(payableStatus(antiga, HOJE)).toBe('vencida');
    expect(payableStatus({ ...antiga, paidAt: '2020-01-05' }, HOJE)).toBe('pago');
  });

  it('consolida saldo previsto, em aberto e vencidos (ignorando as pagas)', () => {
    const list: PayableLike[] = [
      { kind: 'receber', amount: 8000, dueDate: '2026-10-01' },
      { kind: 'pagar', amount: 3000, dueDate: '2026-09-30' },
      { kind: 'pagar', amount: 1200, dueDate: '2026-09-20' }, // vencida
      { kind: 'pagar', amount: 900, dueDate: '2026-09-10', paidAt: '2026-09-11' }, // paga: fora
    ];

    const s = payablesSummary(list, HOJE);

    expect(s.open).toBe(3);
    expect(s.toReceive).toBe(8000);
    expect(s.toPay).toBe(4200);
    expect(s.net).toBe(3800); // saldo previsto
    expect(s.overdue).toBe(1200);
    expect(s.overdueCount).toBe(1);
  });

  it('lista vazia devolve zeros', () => {
    const s = payablesSummary([], HOJE);
    expect(s.open).toBe(0);
    expect(s.net).toBe(0);
    expect(s.overdue).toBe(0);
    expect(s.dueSoon).toBe(0);
  });
});

describe('alerta antes do vencimento', () => {
  const HOJE = '2026-09-24';

  it('conta os dias até o vencimento (negativo quando já venceu)', () => {
    expect(daysUntilDue('2026-10-01', HOJE)).toBe(7);
    expect(daysUntilDue('2026-09-24', HOJE)).toBe(0);
    expect(daysUntilDue('2026-09-20', HOJE)).toBe(-4);
  });

  it('atravessa virada de mês e ano corretamente', () => {
    expect(daysUntilDue('2026-10-01', '2026-09-30')).toBe(1);
    expect(daysUntilDue('2027-01-01', '2026-12-31')).toBe(1);
  });

  it('marca como "vence em breve" só o que está dentro da janela', () => {
    const list: PayableLike[] = [
      { kind: 'pagar', amount: 1000, dueDate: '2026-09-26' }, // em 2 dias -> entra
      { kind: 'pagar', amount: 2000, dueDate: '2026-10-01' }, // em 7 dias -> entra (limite)
      { kind: 'pagar', amount: 4000, dueDate: '2026-10-02' }, // em 8 dias -> fora
      { kind: 'pagar', amount: 500, dueDate: '2026-09-20' }, // vencida -> conta como vencida
    ];

    const s = payablesSummary(list, HOJE, 7);
    expect(s.dueSoonCount).toBe(2);
    expect(s.dueSoon).toBe(3000);
    expect(s.overdueCount).toBe(1);
  });

  it('janela maior (10 dias) captura mais contas', () => {
    const list: PayableLike[] = [{ kind: 'pagar', amount: 4000, dueDate: '2026-10-02' }];
    expect(payablesSummary(list, HOJE, 7).dueSoonCount).toBe(0);
    expect(payablesSummary(list, HOJE, 10).dueSoonCount).toBe(1);
  });

  it('conta paga nunca entra no aviso', () => {
    const list: PayableLike[] = [{ kind: 'pagar', amount: 1000, dueDate: '2026-09-26', paidAt: '2026-09-25' }];
    expect(payablesSummary(list, HOJE, 7).dueSoonCount).toBe(0);
  });
});

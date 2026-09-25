import {
  maintenanceStatus,
  fleetMaintenance,
  addDaysISO,
  maintenanceLabel,
  type PlanLike,
  type OrderLike,
} from '../maintenance';

const HOJE = '2026-09-25';

describe('addDaysISO', () => {
  it('soma dias atravessando mês/ano', () => {
    expect(addDaysISO('2026-09-25', 10)).toBe('2026-10-05');
    expect(addDaysISO('2026-12-28', 5)).toBe('2027-01-02');
  });
});

describe('maintenanceStatus', () => {
  const plan = (o: Partial<PlanLike> = {}): PlanLike => ({ vehicleId: 'v1', type: 'oleo', intervalKm: 10000, intervalDays: 180, ...o });

  it('marca "sem-registro" quando não há ordem daquele tipo', () => {
    const r = maintenanceStatus(plan(), [], 50000, HOJE);
    expect(r.status).toBe('sem-registro');
  });

  it('em dia quando falta bastante km e tempo', () => {
    const orders: OrderLike[] = [{ vehicleId: 'v1', type: 'oleo', date: '2026-09-01', odometerKm: 100000 }];
    const r = maintenanceStatus(plan(), orders, 102000, HOJE); // faltam 8000 km e ~156 dias
    expect(r.status).toBe('em-dia');
    expect(r.kmRemaining).toBe(8000);
    expect(r.nextKm).toBe(110000);
    expect(r.nextDate).toBe('2027-02-28');
  });

  it('vencido por KM (rodou além do intervalo)', () => {
    const orders: OrderLike[] = [{ vehicleId: 'v1', type: 'oleo', date: '2026-09-20', odometerKm: 100000 }];
    const r = maintenanceStatus(plan(), orders, 111000, HOJE); // 1000 km além
    expect(r.status).toBe('vencido');
    expect(r.kmRemaining).toBe(-1000);
  });

  it('vencido por DATA (passou do prazo mesmo com km ok)', () => {
    const orders: OrderLike[] = [{ vehicleId: 'v1', type: 'revisao', date: '2026-01-01', odometerKm: 100000 }];
    const r = maintenanceStatus(plan({ type: 'revisao', intervalKm: 0, intervalDays: 180 }), orders, 100500, HOJE);
    expect(r.status).toBe('vencido'); // 2026-01-01 + 180d = 2026-06-30, já passou
    expect(r.daysRemaining).toBeLessThan(0);
  });

  it('"próximo" quando está dentro da janela de aviso (km)', () => {
    const orders: OrderLike[] = [{ vehicleId: 'v1', type: 'oleo', date: '2026-09-20', odometerKm: 100000 }];
    const r = maintenanceStatus(plan({ intervalDays: 0 }), orders, 109500, HOJE); // faltam 500 km (<=1000)
    expect(r.status).toBe('proximo');
    expect(r.kmRemaining).toBe(500);
  });

  it('usa a ordem mais recente quando há várias', () => {
    const orders: OrderLike[] = [
      { vehicleId: 'v1', type: 'oleo', date: '2026-01-10', odometerKm: 90000 },
      { vehicleId: 'v1', type: 'oleo', date: '2026-09-01', odometerKm: 100000 },
    ];
    const r = maintenanceStatus(plan(), orders, 101000, HOJE);
    expect(r.lastKm).toBe(100000);
    expect(r.kmRemaining).toBe(9000);
  });

  it('não confunde ordem de outro veículo/tipo', () => {
    const orders: OrderLike[] = [
      { vehicleId: 'v2', type: 'oleo', date: '2026-09-01', odometerKm: 100000 },
      { vehicleId: 'v1', type: 'pneu', date: '2026-09-01', odometerKm: 100000 },
    ];
    expect(maintenanceStatus(plan(), orders, 101000, HOJE).status).toBe('sem-registro');
  });
});

describe('fleetMaintenance', () => {
  it('ordena vencidos na frente, depois próximos, depois em dia', () => {
    const plans: PlanLike[] = [
      { id: 'a', vehicleId: 'v1', type: 'oleo', intervalKm: 10000, intervalDays: 0 },   // em dia (falta 8000 km)
      { id: 'b', vehicleId: 'v1', type: 'pneu', intervalKm: 1000, intervalDays: 0 },    // vencido (passou 1000 km)
      { id: 'c', vehicleId: 'v2', type: 'freio', intervalKm: 10000, intervalDays: 0 },  // próximo (falta 200 km)
    ];
    const orders: OrderLike[] = [
      { vehicleId: 'v1', type: 'oleo', date: '2026-09-01', odometerKm: 100000 },
      { vehicleId: 'v1', type: 'pneu', date: '2026-09-01', odometerKm: 100000 },
      { vehicleId: 'v2', type: 'freio', date: '2026-09-01', odometerKm: 100000 },
    ];
    const vehicleKm = { v1: 102000, v2: 109800 };
    const r = fleetMaintenance(plans, orders, vehicleKm, HOJE);
    expect(r.map((x) => x.plan.id)).toEqual(['b', 'c', 'a']);
    expect(r[0].status).toBe('vencido');
  });

  it('ignora planos inativos', () => {
    const plans: PlanLike[] = [{ id: 'x', vehicleId: 'v1', type: 'oleo', intervalKm: 10000, active: false }];
    expect(fleetMaintenance(plans, [], {}, HOJE)).toHaveLength(0);
  });
});

describe('maintenanceLabel', () => {
  it('usa o rótulo livre ou o padrão do tipo', () => {
    expect(maintenanceLabel('oleo')).toBe('Troca de óleo');
    expect(maintenanceLabel('oleo', 'Óleo + filtro')).toBe('Óleo + filtro');
    expect(maintenanceLabel('desconhecido')).toBe('desconhecido');
  });
});

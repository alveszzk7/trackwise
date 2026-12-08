import {
  brDate,
  addDaysIso, fromDbPayable, fromLocalEntry, addMonths, balanceUntil, categoryBreakdown, changePct, daysBetween, groupByDay, monthLabel,
  monthlySeries, payablesSummary, plateFromNote, summarizeMonth, type CashTx, type CashPayable,
} from '../cash';

const tx = (o: Partial<CashTx>): CashTx => ({ id: Math.random().toString(36), kind: 'despesa', category: 'Diesel', amount: 100, date: '2026-10-10', ...o });

const TXS: CashTx[] = [
  tx({ kind: 'receita', category: 'Frete', amount: 10000, date: '2026-10-05' }),
  tx({ kind: 'despesa', category: 'Diesel', amount: 3000, date: '2026-10-06' }),
  tx({ kind: 'despesa', category: 'Pedágio', amount: 500, date: '2026-10-06' }),
  tx({ kind: 'receita', category: 'Frete', amount: 8000, date: '2026-09-12' }),
  tx({ kind: 'despesa', category: 'Diesel', amount: 4000, date: '2026-09-15' }),
];

describe('datas', () => {
  it('soma meses atravessando o ano', () => {
    expect(addMonths('2026-11', 2)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });
  it('rotula o mês e conta dias', () => {
    expect(monthLabel('2026-10')).toBe('outubro de 2026');
    expect(daysBetween('2026-10-30', '2026-11-02')).toBe(3);
  });
});

describe('summarizeMonth / balanceUntil', () => {
  it('soma entradas, saídas, resultado e margem do mês', () => {
    const s = summarizeMonth(TXS, '2026-10');
    expect(s).toMatchObject({ inc: 10000, exp: 3500, result: 6500, count: 3 });
    expect(s.margin).toBeCloseTo(65);
  });
  it('mês vazio dá zero (sem dado de exemplo)', () => {
    expect(summarizeMonth(TXS, '2026-01')).toMatchObject({ inc: 0, exp: 0, result: 0, margin: 0, count: 0 });
  });
  it('saldo acumulado até um mês', () => {
    expect(balanceUntil(TXS, '2026-09')).toBe(4000);
    expect(balanceUntil(TXS, '2026-10')).toBe(10500);
  });
  it('variação % e sem base para comparar', () => {
    expect(changePct(6500, 4000)).toBeCloseTo(62.5);
    expect(changePct(100, 0)).toBeNull();
  });
});

describe('monthlySeries', () => {
  it('gera n meses terminando no mês pedido, com zeros onde não há dado', () => {
    const s = monthlySeries(TXS, '2026-10', 3);
    expect(s.map((p) => p.ym)).toEqual(['2026-08', '2026-09', '2026-10']);
    expect(s[0]).toMatchObject({ inc: 0, exp: 0, label: 'ago' });
    expect(s[2]).toMatchObject({ inc: 10000, exp: 3500 });
  });
});

describe('categoryBreakdown', () => {
  it('ordena por valor e calcula %', () => {
    const c = categoryBreakdown(TXS, '2026-10');
    expect(c.map((x) => x.name)).toEqual(['Diesel', 'Pedágio']);
    expect(c[0].pct).toBe(86);
  });
  it('agrupa o excedente em "Outros"', () => {
    const many = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((n, i) => tx({ category: n, amount: 100 - i }));
    const c = categoryBreakdown(many, '2026-10', 'despesa', 5);
    expect(c).toHaveLength(6);
    expect(c[5].name).toBe('Outros');
  });
});

describe('groupByDay', () => {
  it('agrupa por dia, mais recente primeiro, com Hoje/Ontem e saldo do dia', () => {
    const g = groupByDay(TXS.filter((t) => t.date.startsWith('2026-10')), '2026-10-06');
    expect(g.map((d) => d.label)).toEqual([`Hoje · ${brDate(g[0].date)}`, `Ontem · ${brDate(g[1].date)}`]);
    expect(g[0].net).toBe(-3500);
    expect(g[1].net).toBe(10000);
  });
});

describe('payablesSummary', () => {
  const P: CashPayable[] = [
    { id: '1', kind: 'pagar', description: 'Seguro', amount: 1000, dueDate: '2026-10-20' }, // vencida
    { id: '2', kind: 'pagar', description: 'Pneus', amount: 2000, dueDate: '2026-11-03' }, // em 4 dias
    { id: '3', kind: 'receber', description: 'Frete X', amount: 5000, dueDate: '2026-10-31' },
    { id: '4', kind: 'pagar', description: 'Já paga', amount: 999, dueDate: '2026-10-01', paidAt: '2026-10-01' },
  ];
  it('separa a pagar/receber em aberto, vencidas e próximas', () => {
    const s = payablesSummary(P, '2026-10-30');
    expect(s).toMatchObject({ toPay: 3000, toReceive: 5000, overdueCount: 1, overdueAmount: 1000, dueSoonCount: 2 });
    expect(s.monthToPay).toBe(1000); // só o que vence até o fim do mês
    expect(s.monthToReceive).toBe(5000);
  });
});

describe('conversores e datas extras', () => {
  it('soma dias atravessando o mês', () => {
    expect(addDaysIso('2026-10-30', 3)).toBe('2026-11-02');
    expect(addDaysIso('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('lançamento local usa a data escolhida e marca como pendente', () => {
    const t = fromLocalEntry({ id: 'x', type: 'despesa', category: 'Diesel', amount: 50, vehicle: 'RTK-2F19', isoDate: '2026-10-01', createdAt: Date.now(), pendingSync: true });
    expect(t).toMatchObject({ date: '2026-10-01', pending: true, note: 'Diesel · RTK-2F19' });
  });
  it('lançamento local antigo (sem isoDate) cai no dia de criação', () => {
    const created = new Date(2026, 9, 15, 23, 30).getTime(); // 23h30 local: não pode virar dia 16
    expect(fromLocalEntry({ id: 'y', type: 'receita', category: 'Frete', amount: 1, createdAt: created, pendingSync: false }).date).toBe('2026-10-15');
  });
  it('conta do banco normaliza tipo e datas', () => {
    expect(fromDbPayable({ id: 'p', kind: 'receber', description: 'X', amount: 9, dueDate: '2026-11-05', paidAt: null }))
      .toMatchObject({ kind: 'receber', dueDate: '2026-11-05', paidAt: null });
  });
});

describe('plateFromNote', () => {
  it('acha placa antiga e Mercosul', () => {
    expect(plateFromNote('Diesel · RTK-2F19')).toBe('RTK-2F19');
    expect(plateFromNote('Pedágio · abc1234')).toBe('ABC1234');
    expect(plateFromNote('Sem placa')).toBeNull();
  });
});

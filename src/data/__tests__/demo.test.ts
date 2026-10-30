import { demoData } from '../demo';
import { addMonths, monthOf, payablesSummary, summarizeMonth } from '../../services/cash';
import { rankDrivers } from '../../services/driverScore';

const TODAY = '2026-10-30';

describe('dados de demonstração', () => {
  const d = demoData(TODAY);

  it('é determinístico (mesmo dia = mesmos números)', () => {
    expect(demoData(TODAY)).toBe(d);
    expect(d.txs.length).toBeGreaterThan(200);
  });

  it('nunca gera lançamento no futuro', () => {
    expect(d.txs.every((t) => t.date <= TODAY)).toBe(true);
    expect(d.trips.every((t) => t.date <= TODAY)).toBe(true);
  });

  it('meses fechados dão lucro com margem plausível (10–40%)', () => {
    for (let k = 1; k <= 5; k++) {
      const s = summarizeMonth(d.txs, addMonths(monthOf(TODAY), -k));
      expect(s.result).toBeGreaterThan(0);
      expect(s.margin).toBeGreaterThan(10);
      expect(s.margin).toBeLessThan(40);
    }
  });

  it('tem conta vencida e conta a vencer para mostrar os alertas', () => {
    const p = payablesSummary(d.payables, TODAY);
    expect(p.overdueCount).toBeGreaterThanOrEqual(1);
    expect(p.dueSoonCount).toBeGreaterThanOrEqual(1);
    expect(p.toReceive).toBeGreaterThan(0);
  });

  it('o ranking mostra os casos das regras: econômico na frente, novato em formação, doc vencido', () => {
    const r = rankDrivers(
      d.trips.map((t) => ({ ...t, driver: t.driver.name })),
      undefined,
      d.documents,
    );
    expect(r).toHaveLength(5);
    const by = (n: string) => r.find((x) => x.driver === n)!;
    expect(by('João Pereira').score).toBeGreaterThan(by('Marcos Lima').score);
    expect(by('Ana Ribeiro').provisional).toBe(true);
    expect(r[r.length - 1].driver).toBe('Ana Ribeiro'); // provisória vai para o fim
    expect(by('Marcos Lima').flags.some((f) => /vencido/i.test(f))).toBe(true);
  });
});

import { documentStatus, rankDocuments, documentsSummary, docLabel, type DocLike } from '../documents';

const HOJE = '2026-09-25';

describe('documentStatus', () => {
  it('classifica vencido, vence em breve e em dia', () => {
    expect(documentStatus('2026-09-20', HOJE).status).toBe('vencido');
    expect(documentStatus('2026-10-10', HOJE).status).toBe('vence-breve'); // 15 dias (<=30)
    expect(documentStatus('2026-12-31', HOJE).status).toBe('em-dia'); // ~97 dias
  });

  it('respeita a antecedência configurável', () => {
    expect(documentStatus('2026-10-10', HOJE, 30).status).toBe('vence-breve');
    expect(documentStatus('2026-10-10', HOJE, 7).status).toBe('em-dia'); // fora da janela de 7 dias
  });

  it('conta os dias corretamente', () => {
    expect(documentStatus('2026-10-05', HOJE).daysRemaining).toBe(10);
    expect(documentStatus('2026-09-15', HOJE).daysRemaining).toBe(-10);
  });
});

describe('rankDocuments', () => {
  const list: DocLike[] = [
    { id: 'a', type: 'crlv', dueDate: '2026-12-01' },   // em dia
    { id: 'b', type: 'cnh', dueDate: '2026-09-10' },    // vencido
    { id: 'c', type: 'seguro', dueDate: '2026-10-05' }, // vence breve (10d)
    { id: 'd', type: 'antt', dueDate: '2026-09-01' },   // vencido (mais antigo)
  ];

  it('ordena vencidos primeiro (mais atrasado na frente) e depois por urgência', () => {
    const r = rankDocuments(list, HOJE);
    expect(r.map((d) => d.id)).toEqual(['d', 'b', 'c', 'a']);
    expect(r[0].status).toBe('vencido');
  });

  it('resume total, vencidos e a vencer', () => {
    const s = documentsSummary(list, HOJE);
    expect(s.total).toBe(4);
    expect(s.overdue).toBe(2);
    expect(s.soon).toBe(1);
  });

  it('lida com lista vazia', () => {
    expect(rankDocuments([], HOJE)).toEqual([]);
    expect(documentsSummary([], HOJE)).toEqual({ total: 0, overdue: 0, soon: 0 });
  });
});

describe('docLabel', () => {
  it('usa o rótulo livre ou o padrão do tipo', () => {
    expect(docLabel('cnh')).toBe('CNH');
    expect(docLabel('crlv', 'Licenciamento 2026')).toBe('Licenciamento 2026');
    expect(docLabel('xyz')).toBe('xyz');
  });
});
